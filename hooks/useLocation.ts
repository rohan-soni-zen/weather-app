import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";

export interface LocationData {
	latitude: number;
	longitude: number;
	city?: string;
	region?: string;
	country?: string;
	timestamp: number;
}

export interface LocationState {
	location: LocationData | null;
	loading: boolean;
	error: string | null;
	permissionGranted: boolean;
}

export const useLocation = () => {
	const [state, setState] = useState<LocationState>({
		location: null,
		loading: false,
		error: null,
		permissionGranted: false,
	});

	const requestPermission = useCallback(async () => {
		try {
			setState(prev => ({ ...prev, loading: true, error: null }));

			const { status } =
				await Location.requestForegroundPermissionsAsync();
			const granted = status === "granted";

			setState(prev => ({
				...prev,
				permissionGranted: granted,
				loading: false,
			}));

			return granted;
		} catch (error) {
			setState(prev => ({
				...prev,
				error: "Failed to request location permission",
				loading: false,
			}));
			return false;
		}
	}, []);

	const getCurrentLocation = useCallback(async () => {
		try {
			setState(prev => ({ ...prev, loading: true, error: null }));

			// Check if permission is granted
			const { status } = await Location.getForegroundPermissionsAsync();
			if (status !== "granted") {
				const granted = await requestPermission();
				if (!granted) {
					setState(prev => ({
						...prev,
						error: "Location permission denied",
						loading: false,
					}));
					return null;
				}
			}

			// Get current position
			const location = await Location.getCurrentPositionAsync({
				accuracy: Location.Accuracy.Balanced,
				timeInterval: 10000,
				distanceInterval: 10,
			});

			const locationData: LocationData = {
				latitude: location.coords.latitude,
				longitude: location.coords.longitude,
				timestamp: location.timestamp,
			};

			setState(prev => ({
				...prev,
				location: locationData,
				loading: false,
				permissionGranted: true,
			}));

			return locationData;
		} catch (error) {
			setState(prev => ({
				...prev,
				error: "Failed to get current location",
				loading: false,
			}));
			return null;
		}
	}, [requestPermission]);

	const getCityName = useCallback(
		async (latitude: number, longitude: number) => {
			try {
				setState(prev => ({ ...prev, loading: true, error: null }));

				const reverseGeocode = await Location.reverseGeocodeAsync({
					latitude,
					longitude,
				});

				if (reverseGeocode.length > 0) {
					const address = reverseGeocode[0];
					const city =
						address.city || address.subregion || address.region;
					const region = address.region;
					const country = address.country;

					setState(prev => ({
						...prev,
						location: prev.location
							? {
									...prev.location,
									city,
									region,
									country,
							  }
							: null,
						loading: false,
					}));

					return { city, region, country };
				}

				setState(prev => ({ ...prev, loading: false }));
				return null;
			} catch (error) {
				setState(prev => ({
					...prev,
					error: "Failed to get city name",
					loading: false,
				}));
				return null;
			}
		},
		[]
	);

	const getLocationWithCity = useCallback(async () => {
		const location = await getCurrentLocation();
		if (location) {
			await getCityName(location.latitude, location.longitude);
		}
	}, [getCurrentLocation, getCityName]);

	const clearError = useCallback(() => {
		setState(prev => ({ ...prev, error: null }));
	}, []);

	const resetLocation = useCallback(() => {
		setState({
			location: null,
			loading: false,
			error: null,
			permissionGranted: false,
		});
	}, []);

	// Check permission status on mount
	useEffect(() => {
		const checkPermission = async () => {
			try {
				const { status } =
					await Location.getForegroundPermissionsAsync();
				setState(prev => ({
					...prev,
					permissionGranted: status === "granted",
				}));
			} catch (error) {
				console.warn("Failed to check location permission:", error);
			}
		};

		checkPermission();
	}, []);

	return {
		...state,
		getCurrentLocation,
		getCityName,
		getLocationWithCity,
		requestPermission,
		clearError,
		resetLocation,
	};
};
