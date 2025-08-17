import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Location from "expo-location";
import { useEffect, useState } from "react";

export interface CurrentLocation {
	latitude: number;
	longitude: number;
	city?: string;
	region?: string;
	country?: string;
	accuracy?: number;
	timestamp: number;
}

const LOCATION_STORAGE_KEY = "last_known_location";

// Helper function to save location to AsyncStorage
const saveLocationToStorage = async (
	location: CurrentLocation
): Promise<void> => {
	try {
		await AsyncStorage.setItem(
			LOCATION_STORAGE_KEY,
			JSON.stringify(location)
		);
	} catch (error) {
		console.warn("Failed to save location to storage:", error);
	}
};

// Helper function to load location from AsyncStorage
const loadLocationFromStorage = async (): Promise<CurrentLocation | null> => {
	try {
		const stored = await AsyncStorage.getItem(LOCATION_STORAGE_KEY);
		if (stored) {
			const location = JSON.parse(stored);
			// Validate the stored data has required fields
			if (location.latitude && location.longitude) {
				return location;
			}
		}
	} catch (error) {
		console.warn("Failed to load location from storage:", error);
	}
	return null;
};

export const useLocationQuery = () => {
	const queryClient = useQueryClient();
	const [isInitialized, setIsInitialized] = useState(false);

	// Query for current location data
	const locationQuery = useQuery({
		queryKey: ["location"],
		queryFn: async (): Promise<CurrentLocation | null> => {
			// Check if permission is granted
			const { status } = await Location.getForegroundPermissionsAsync();
			if (status !== "granted") {
				throw new Error("Location permission not granted");
			}

			// Get current position
			const position = await Location.getCurrentPositionAsync({
				accuracy: Location.Accuracy.Balanced,
				timeInterval: 10000,
				distanceInterval: 10,
			});

			const locationData: CurrentLocation = {
				latitude: position.coords.latitude,
				longitude: position.coords.longitude,
				accuracy: position.coords.accuracy,
				timestamp: position.timestamp,
			};

			// Get city name using reverse geocoding
			try {
				const reverseGeocode = await Location.reverseGeocodeAsync({
					latitude: position.coords.latitude,
					longitude: position.coords.longitude,
				});

				if (reverseGeocode.length > 0) {
					const address = reverseGeocode[0];
					locationData.city =
						address.city || address.subregion || address.region;
					locationData.region = address.region;
					locationData.country = address.country;
				}
			} catch (geocodeError) {
				console.warn("Failed to get city name:", geocodeError);
				// Don't fail the entire request if geocoding fails
			}

			// Save to local storage
			await saveLocationToStorage(locationData);

			return locationData;
		},
		enabled: false, // Don't run automatically, we'll control it
		staleTime: 5 * 60 * 1000, // 5 minutes
		gcTime: 10 * 60 * 1000, // 10 minutes
	});

	// Mutation for requesting location permission
	const permissionMutation = useMutation({
		mutationFn: async (): Promise<boolean> => {
			const { status } =
				await Location.requestForegroundPermissionsAsync();
			const granted = status === "granted";

			if (granted) {
				// Automatically fetch location after permission is granted
				locationQuery.refetch();
			}

			return granted;
		},
	});

	// Mutation for fetching location
	const fetchLocationMutation = useMutation({
		mutationFn: async (): Promise<CurrentLocation | null> => {
			// Check permission first
			let { status } = await Location.getForegroundPermissionsAsync();
			if (status !== "granted") {
				const granted = await permissionMutation.mutateAsync();
				if (!granted) {
					throw new Error("Location permission denied");
				}
			}

			// Get current position
			const position = await Location.getCurrentPositionAsync({
				accuracy: Location.Accuracy.Balanced,
				timeInterval: 10000,
				distanceInterval: 10,
			});

			const locationData: CurrentLocation = {
				latitude: position.coords.latitude,
				longitude: position.coords.longitude,
				accuracy: position.coords.accuracy,
				timestamp: position.timestamp,
			};

			// Get city name using reverse geocoding
			try {
				const reverseGeocode = await Location.reverseGeocodeAsync({
					latitude: position.coords.latitude,
					longitude: position.coords.longitude,
				});

				if (reverseGeocode.length > 0) {
					const address = reverseGeocode[0];
					locationData.city =
						address.city || address.subregion || address.region;
					locationData.region = address.region;
					locationData.country = address.country;
				}
			} catch (geocodeError) {
				console.warn("Failed to get city name:", geocodeError);
				// Don't fail the entire request if geocoding fails
			}

			// Save to local storage
			await saveLocationToStorage(locationData);

			return locationData;
		},
		onSuccess: data => {
			if (data) {
				// Update the query cache with new data using setQueryData
				queryClient.setQueryData(["location"], data);
			}
		},
	});

	// Initialize location on mount
	useEffect(() => {
		const initializeLocation = async () => {
			try {
				// First, try to load from storage
				const storedLocation = await loadLocationFromStorage();

				if (storedLocation) {
					// Set the stored location in the cache
					queryClient.setQueryData(["location"], storedLocation);
				}

				// Check if we have location permission
				const { status } =
					await Location.getForegroundPermissionsAsync();

				if (status === "granted") {
					// If we have permission, fetch fresh location
					await fetchLocationMutation.mutateAsync();
				} else if (storedLocation) {
					// If no permission but we have stored location, use that
					// The user can manually refresh to get current location
				}
			} catch (error) {
				console.warn("Failed to initialize location:", error);
			} finally {
				setIsInitialized(true);
			}
		};

		initializeLocation();
	}, []);

	const requestPermission = async (): Promise<boolean> => {
		return permissionMutation.mutateAsync();
	};

	const fetchLocation = async (): Promise<CurrentLocation | null> => {
		return fetchLocationMutation.mutateAsync();
	};

	const isLoading =
		locationQuery.isFetching ||
		fetchLocationMutation.isPending ||
		permissionMutation.isPending ||
		!isInitialized;

	const error =
		locationQuery.error ||
		fetchLocationMutation.error ||
		permissionMutation.error;

	const location = locationQuery.data;
	const permissionGranted = locationQuery.data !== undefined || !error;

	return {
		location,
		loading: isLoading,
		error: error?.message || null,
		permissionGranted,
		fetchLocation,
		requestPermission,
		refetch: locationQuery.refetch,
		isInitialized,
	};
};
