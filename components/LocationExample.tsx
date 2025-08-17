import { useCurrentLocation } from "@/hooks/useCurrentLocation";
import { useTimeBasedTheme } from "@/hooks/useTimeBasedTheme";
import { ThemeColors } from "@/constants/ThemeColors";
import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export const LocationExample = () => {
	const {
		location,
		loading,
		error,
		permissionGranted,
		fetchLocation,
		requestPermission,
		clearError,
	} = useCurrentLocation(false); // Don't auto-fetch on mount
	
	const theme = useTimeBasedTheme();
	const isDark = theme.isDay === false;
	const colors = isDark ? ThemeColors.dark : ThemeColors.light;

	const handleGetLocation = async () => {
		if (!permissionGranted) {
			const granted = await requestPermission();
			if (!granted) {
				Alert.alert(
					"Permission Denied",
					"Location permission is required to get your current location."
				);
				return;
			}
		}

		await fetchLocation();
	};

	const formatTimestamp = (timestamp: number) => {
		return new Date(timestamp).toLocaleString();
	};

	return (
		<View style={styles.container}>
			<Text style={styles.title}>Location Example</Text>

			{!permissionGranted && (
				<TouchableOpacity
					style={styles.button}
					onPress={requestPermission}
				>
					<Text style={styles.buttonText}>
						Grant Location Permission
					</Text>
				</TouchableOpacity>
			)}

			<TouchableOpacity
				style={[styles.button, loading && styles.buttonDisabled]}
				onPress={handleGetLocation}
				disabled={loading}
			>
				<Text style={styles.buttonText}>
					{loading ? "Getting Location..." : "Get Current Location"}
				</Text>
			</TouchableOpacity>

			{error && (
				<View style={styles.errorContainer}>
					<Text style={styles.errorText}>{error}</Text>
					<TouchableOpacity
						style={styles.clearButton}
						onPress={clearError}
					>
						<Text style={styles.clearButtonText}>Clear Error</Text>
					</TouchableOpacity>
				</View>
			)}

			{location && (
				<View style={styles.locationContainer}>
					<Text style={styles.locationTitle}>Current Location:</Text>
					<Text style={styles.locationText}>
						Latitude: {location.latitude.toFixed(6)}
					</Text>
					<Text style={styles.locationText}>
						Longitude: {location.longitude.toFixed(6)}
					</Text>
					{location.city && (
						<Text style={styles.locationText}>
							City: {location.city}
						</Text>
					)}
					{location.region && (
						<Text style={styles.locationText}>
							Region: {location.region}
						</Text>
					)}
					{location.country && (
						<Text style={styles.locationText}>
							Country: {location.country}
						</Text>
					)}
					{location.accuracy && (
						<Text style={styles.locationText}>
							Accuracy: {location.accuracy.toFixed(1)}m
						</Text>
					)}
					<Text style={styles.locationText}>
						Time: {formatTimestamp(location.timestamp)}
					</Text>
				</View>
			)}
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		padding: 20,
	},
	title: {
		fontSize: 24,
		fontWeight: "bold",
		marginBottom: 20,
		textAlign: "center",
	},
	button: {
		padding: 15,
		borderRadius: 8,
		marginBottom: 15,
		alignItems: "center",
	},
	buttonDisabled: {
		// Theme color applied dynamically
	},
	buttonText: {
		fontSize: 16,
		fontWeight: "600",
	},
	errorContainer: {
		padding: 15,
		borderRadius: 8,
		marginBottom: 15,
		borderWidth: 1,
	},
	errorText: {
		fontSize: 14,
		marginBottom: 10,
	},
	clearButton: {
		padding: 8,
		borderRadius: 4,
		alignSelf: "flex-start",
	},
	clearButtonText: {
		fontSize: 12,
	},
	locationContainer: {
		padding: 15,
		borderRadius: 8,
		borderWidth: 1,
	},
	locationTitle: {
		fontSize: 18,
		fontWeight: "bold",
		marginBottom: 10,
	},
	locationText: {
		fontSize: 14,
		marginBottom: 5,
	},
});
