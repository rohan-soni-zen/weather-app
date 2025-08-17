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

export const useCurrentLocation = (autoFetch = true) => {
	const [location, setLocation] = useState<CurrentLocation | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [permissionGranted, setPermissionGranted] = useState(false);

	const requestPermission = async (): Promise<boolean> => {
		try {
			const { status } =
				await Location.requestForegroundPermissionsAsync();
			const granted = status === "granted";
			setPermissionGranted(granted);
			return granted;
		} catch (err) {
			setError("Failed to request location permission");
			return false;
		}
	};

	const fetchLocation = async (): Promise<CurrentLocation | null> => {
		try {
			setLoading(true);
			setError(null);

			// Check permission
			let { status } = await Location.getForegroundPermissionsAsync();
			if (status !== "granted") {
				const granted = await requestPermission();
				if (!granted) {
					setError("Location permission denied");
					setLoading(false);
					return null;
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

			setLocation(locationData);
			setLoading(false);
			return locationData;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Failed to get location";
			setError(errorMessage);
			setLoading(false);
			return null;
		}
	};

	const clearError = () => setError(null);

	const reset = () => {
		setLocation(null);
		setLoading(false);
		setError(null);
	};

	// Auto-fetch location on mount if enabled
	useEffect(() => {
		if (autoFetch) {
			fetchLocation();
		}
	}, [autoFetch]);

	return {
		location,
		loading,
		error,
		permissionGranted,
		fetchLocation,
		requestPermission,
		clearError,
		reset,
	};
};
