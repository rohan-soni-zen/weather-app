import { useColorScheme } from "@/hooks/useColorScheme";
import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import {
	Droplets,
	Eye,
	Gauge,
	Sun,
	Thermometer,
	Wind,
} from "lucide-react-native";
import React, { useEffect } from "react";
import { Image, StyleSheet, View } from "react-native";
import { FAB, ProgressBar, SegmentedButtons } from "react-native-paper";

import { ThemedText } from "@/components/ThemedText";
import { LocationProgressBar } from "@/components/ui/LocationProgressBar";
import { useLocationQuery } from "@/hooks/useLocationQuery";
import { useTimeBasedTheme } from "@/hooks/useTimeBasedTheme";
import { useUnits } from "@/hooks/useUnits";
import { useWeather } from "@/hooks/useWeather";

export default function HomeScreen() {
	const theme = useTimeBasedTheme();
	const { units, toggleUnits, getUnitSymbol } = useUnits();
	const params = useLocalSearchParams();
	const queryClient = useQueryClient();
	const {
		location,
		loading: locationLoading,
		permissionGranted,
		fetchLocation,
		requestPermission,
	} = useLocationQuery();
	const colorScheme = useColorScheme();

	// Handle location parameters from navigation
	useEffect(() => {
		if (params.lat && params.lon && params.locationName) {
			// Clear the params to prevent re-triggering
			router.setParams({});

			// Create a new location object with the received coordinates
			const newLocation = {
				latitude: parseFloat(params.lat as string),
				longitude: parseFloat(params.lon as string),
				city: params.locationName as string,
				timestamp: Date.now(),
			};

			// Update the location query cache directly to trigger weather refresh
			// This bypasses the need to fetch from device location
			queryClient.setQueryData(["location"], newLocation);
		}
	}, [params.lat, params.lon, params.locationName]);

	const {
		weather,
		loading: weatherLoading,
		error: weatherError,
	} = useWeather(
		location ? { lat: location.latitude, lon: location.longitude } : null,
		units
	);

	const isLoading = weatherLoading;

	const handleLocationPress = async () => {
		if (!permissionGranted) {
			await requestPermission();
		} else {
			await fetchLocation();
		}
	};

	return (
		<View style={[styles.container]}>
			{/* Progress bar at the top */}
			<LocationProgressBar visible={isLoading} />

			{/* Main weather display */}
			<View
				style={[
					styles.weatherContainer,
					{
						backgroundColor:
							colorScheme === "dark" ? "#000" : "#fff",
					},
				]}
			>
				{/* City and coordinates info */}
				{weather?.location?.name && (
					<View
						style={[
							styles.weatherCard,
							{ backgroundColor: theme.backgroundColor },
						]}
					>
						<View style={styles.locationHeader}>
							<ThemedText
								type="subtitle"
								style={[
									styles.cityName,
									{
										color: theme.textColor,
									},
								]}
							>
								{weather.location.name}
								{weather.location.country &&
									`, ${weather.location.country}`}
							</ThemedText>

							<ThemedText
								style={[
									styles.coordinates,
									{
										color: theme.textColor,
										opacity: 0.7,
									},
								]}
							>
								{weather.location.coordinates.lat.toFixed(6)},{" "}
								{weather.location.coordinates.lon.toFixed(6)}
							</ThemedText>
						</View>

						{weather?.current && (
							<View>
								{/* Main weather info with icon and temperature */}
								<View style={styles.temperatureRow}>
									<View style={styles.weatherIconContainer}>
										<Image
											source={getWeatherIconSource(
												weather.current.icon
											)}
											style={styles.weatherIcon}
											resizeMode="contain"
										/>
									</View>
									<View style={styles.temperatureContainer}>
										<ThemedText
											style={[
												styles.temperature,
												{ color: theme.textColor },
											]}
										>
											{weather.current.temperature}
											{getUnitSymbol()}
										</ThemedText>
									</View>
								</View>

								{/* Description and feels like below temperature */}
								<View style={styles.descriptionSection}>
									<ThemedText
										style={[
											styles.feelsLike,
											{
												color: theme.textColor,
												opacity: 0.9,
											},
										]}
									>
										Feels like {weather.current.feelsLike}
										{getUnitSymbol()}
									</ThemedText>
									<ThemedText
										style={[
											styles.weatherDescription,
											{ color: theme.textColor },
										]}
									>
										{weather.current.description}
									</ThemedText>
									<ThemedText
										style={[
											styles.windDescription,
											{
												color: theme.textColor,
												opacity: 0.8,
											},
										]}
									>
										{getWindDescription(
											weather.current.windSpeed
										)}
									</ThemedText>
								</View>

								{/* Detailed weather information in two columns */}
								<View style={styles.detailedInfoContainer}>
									<View style={styles.detailedInfoGrid}>
										{/* Left Column */}
										<View style={styles.leftColumn}>
											<View style={styles.infoRow}>
												<Wind
													size={18}
													color={theme.textColor}
													style={{
														marginRight: 8,
													}}
												/>
												<ThemedText
													style={[
														styles.infoText,
														{
															color: theme.textColor,
															opacity: 0.8,
														},
													]}
												>
													{weather.current.windSpeed}
													m/s{" "}
													{getWindDirection(
														weather.current
															.windDirection
													)}
												</ThemedText>
											</View>
											<View style={styles.infoRow}>
												<Droplets
													size={18}
													color={theme.textColor}
													style={{
														marginRight: 8,
													}}
												/>
												<ThemedText
													style={[
														styles.infoText,
														{
															color: theme.textColor,
															opacity: 0.8,
														},
													]}
												>
													Humidity:{" "}
													{weather.current.humidity}%
												</ThemedText>
											</View>
											{weather.current.dewPoint && (
												<View style={styles.infoRow}>
													<Thermometer
														size={18}
														color={theme.textColor}
														style={{
															marginRight: 8,
														}}
													/>
													<ThemedText
														style={[
															styles.infoText,
															{
																color: theme.textColor,
																opacity: 0.8,
															},
														]}
													>
														Dew point:{" "}
														{Math.round(
															weather.current
																.dewPoint
														)}
														{getUnitSymbol()}
													</ThemedText>
												</View>
											)}
										</View>

										{/* Right Column */}
										<View style={styles.rightColumn}>
											<View style={styles.infoRow}>
												<Gauge
													size={18}
													color={theme.textColor}
													style={{
														marginRight: 8,
													}}
												/>
												<ThemedText
													style={[
														styles.infoText,
														{
															color: theme.textColor,
															opacity: 0.8,
														},
													]}
												>
													{weather.current.pressure}
													hPa
												</ThemedText>
											</View>
											{weather.current.uvIndex !==
												undefined && (
												<View style={styles.infoRow}>
													<Sun
														size={18}
														color={theme.textColor}
														style={{
															marginRight: 8,
														}}
													/>
													<ThemedText
														style={[
															styles.infoText,
															{
																color: theme.textColor,
																opacity: 0.8,
															},
														]}
													>
														UV:{" "}
														{
															weather.current
																.uvIndex
														}
													</ThemedText>
												</View>
											)}
											<View style={styles.infoRow}>
												<Eye
													size={18}
													color={theme.textColor}
													style={{
														marginRight: 8,
													}}
												/>
												<ThemedText
													style={[
														styles.infoText,
														{
															color: theme.textColor,
															opacity: 0.8,
														},
													]}
												>
													Visibility:{" "}
													{weather.current.visibility}
													km
												</ThemedText>
											</View>
										</View>
									</View>
								</View>

								<View style={styles.bottomSection}>
									<View style={styles.dateContainer}>
										<ThemedText
											style={[
												styles.todayText,
												{ color: theme.textColor },
											]}
										>
											Today
										</ThemedText>
										<ThemedText
											style={[
												styles.dateText,
												{
													color: theme.textColor,
													opacity: 0.9,
												},
											]}
										>
											{getFormattedDate()}
										</ThemedText>
									</View>

									<View style={styles.minMaxContainer}>
										<ThemedText
											style={[
												styles.minMaxText,
												{ color: theme.textColor },
											]}
										>
											{getMinMaxTemps(
												weather,
												getUnitSymbol
											)}{" "}
											{getUnitSymbol()}
										</ThemedText>
									</View>
								</View>
							</View>
						)}
					</View>
				)}

				{/* Units Toggle - Outside the card */}
				{weather?.location?.name && (
					<View style={[styles.unitsToggleContainer]}>
						<SegmentedButtons
							value={units}
							onValueChange={(value: string) => {
								if (value && value !== units) {
									toggleUnits();
								}
							}}
							buttons={[
								{
									value: "metric",
									label: "°C",
									checkedColor: theme.backgroundColor,
									uncheckedColor: theme.textColor,
									showSelectedCheck: true,
								},
								{
									value: "imperial",
									label: "°F",
									checkedColor: theme.backgroundColor,
									uncheckedColor: theme.textColor,
									showSelectedCheck: true,
								},
							]}
							style={[styles.segmentedButtons]}
							theme={{
								colors: {
									secondaryContainer: theme.textColor,
								},
							}}
						/>
					</View>
				)}

				{/* Loading state */}
				{isLoading && !weather?.location?.name && (
					<View style={styles.loadingContainer}>
						<ProgressBar
							indeterminate
							color={theme.textColor}
							style={styles.progressBar}
						/>
						<ThemedText
							style={[
								styles.loadingText,
								{ color: theme.textColor, opacity: 0.8 },
							]}
						>
							Loading weather...
						</ThemedText>
					</View>
				)}

				{/* Error state */}
				{!isLoading && !weather?.location?.name && (
					<ThemedText
						style={[
							styles.errorText,
							{ color: theme.textColor, opacity: 0.8 },
						]}
					>
						Weather data not available
					</ThemedText>
				)}
			</View>

			<FAB
				icon={isLoading ? "loading" : "target"}
				onPress={handleLocationPress}
				style={[styles.fab, { backgroundColor: theme.backgroundColor }]}
				loading={isLoading}
				color={theme.textColor}
				disabled={isLoading}
			/>
		</View>
	);
}

// Helper function to get weather icon source from OpenWeatherMap icon code
const getWeatherIconSource = (iconCode: string) => {
	// Map OpenWeatherMap icon codes to our asset files
	const iconMap: { [key: string]: any } = {
		"01d": require("@/assets/weather-icons/01d.png"),
		"01n": require("@/assets/weather-icons/01n.png"),
		"02d": require("@/assets/weather-icons/02d.png"),
		"02n": require("@/assets/weather-icons/02n.png"),
		"03d": require("@/assets/weather-icons/03d.png"),
		"03n": require("@/assets/weather-icons/03n.png"),
		"04d": require("@/assets/weather-icons/04d.png"),
		"04n": require("@/assets/weather-icons/04n.png"),
		"09d": require("@/assets/weather-icons/09d.png"),
		"09n": require("@/assets/weather-icons/09n.png"),
		"10d": require("@/assets/weather-icons/10d.png"),
		"10n": require("@/assets/weather-icons/10n.png"),
		"11d": require("@/assets/weather-icons/11d.png"),
		"11n": require("@/assets/weather-icons/11n.png"),
		"13d": require("@/assets/weather-icons/13d.png"),
		"13n": require("@/assets/weather-icons/13n.png"),
		"50d": require("@/assets/weather-icons/50d.png"),
		"50n": require("@/assets/weather-icons/50n.png"),
	};

	// Return the icon source or fallback to clear day icon
	return iconMap[iconCode] || iconMap["01d"];
};

// Helper function to get formatted date
const getFormattedDate = (): string => {
	const now = new Date();
	const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
	const months = [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec",
	];

	return `${days[now.getDay()]} ${now.getDate()} ${months[now.getMonth()]}`;
};

// Helper function to get min and max temperatures
const getMinMaxTemps = (weather: any, getUnitSymbol: () => string): string => {
	const min = weather.current.tempMin;
	const max = weather.current.tempMax;

	return `${min} ${max}`;
};

// Helper function to get wind description
const getWindDescription = (speed: number): string => {
	if (speed < 0.3) return "Calm";
	if (speed < 3.4) return "Light Air";
	if (speed < 8.0) return "Light Breeze";
	if (speed < 13.9) return "Gentle Breeze";
	if (speed < 20.7) return "Moderate Breeze";
	if (speed < 28.4) return "Fresh Breeze";
	if (speed < 36.9) return "Strong Breeze";
	if (speed < 46.6) return "Near Gale";
	if (speed < 54.4) return "Gale";
	if (speed < 63.9) return "Strong Gale";
	if (speed < 74.9) return "Storm";
	if (speed < 88.2) return "Violent Storm";
	if (speed < 102.9) return "Hurricane Force";
	return "Extreme Hurricane Force";
};

// Helper function to get wind direction
const getWindDirection = (degrees: number): string => {
	if (degrees >= 348.75 || degrees < 11.25) return "N";
	if (degrees >= 11.25 && degrees < 33.75) return "NNE";
	if (degrees >= 33.75 && degrees < 56.25) return "NE";
	if (degrees >= 56.25 && degrees < 78.75) return "ENE";
	if (degrees >= 78.75 && degrees < 101.25) return "E";
	if (degrees >= 101.25 && degrees < 123.75) return "ESE";
	if (degrees >= 123.75 && degrees < 146.25) return "SE";
	if (degrees >= 146.25 && degrees < 168.75) return "SSE";
	if (degrees >= 168.75 && degrees < 191.25) return "S";
	if (degrees >= 191.25 && degrees < 213.75) return "SSW";
	if (degrees >= 213.75 && degrees < 236.25) return "SW";
	if (degrees >= 236.25 && degrees < 258.75) return "WSW";
	if (degrees >= 258.75 && degrees < 281.25) return "W";
	if (degrees >= 281.25 && degrees < 303.75) return "WNW";
	if (degrees >= 303.75 && degrees < 326.25) return "NW";
	if (degrees >= 326.25 && degrees < 348.75) return "NNW";
	return "N"; // Default to North
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		position: "relative",
	},
	weatherContainer: {
		flex: 1,
		alignItems: "center",
		justifyContent: "flex-start",
		shadowOffset: {
			width: 0,
			height: 4,
		},
		shadowOpacity: 0.15,
		shadowRadius: 12,
		elevation: 8,
	},
	weatherCard: {
		borderRadius: 15,
		padding: 20,
		paddingTop: 60,
		marginBottom: 20,
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.2,
		shadowRadius: 10,
		elevation: 5,
		width: "100%",
		alignSelf: "center",
	},
	locationHeader: {
		display: "flex",
		flexDirection: "column",
		justifyContent: "center",
		alignItems: "center",
	},
	cityName: {
		fontSize: 20,
		fontWeight: "light",
		textAlign: "center",
	},
	addressLine: {
		fontSize: 14,
		marginTop: 4,
	},
	coordinates: {
		fontSize: 14,
		fontFamily: "monospace",
	},
	weatherDescription: {
		fontSize: 18,
		textAlign: "center",
		textTransform: "capitalize",
		width: "100%",
		marginBottom: 24,
		fontWeight: "bold",
	},
	temperatureRow: {
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		marginBottom: 24,
		paddingHorizontal: 20,
		paddingVertical: 20,
		width: "100%",
	},
	weatherIconContainer: {
		marginBottom: 20,
		width: 100,
		height: 100,
		justifyContent: "center",
		alignItems: "center",
	},
	weatherIcon: {
		width: 100,
		height: 100,
	},
	temperatureContainer: {
		alignItems: "center",
		justifyContent: "center",
	},
	temperature: {
		fontSize: 72,
		fontWeight: "300",
		lineHeight: 72,
	},
	feelsLike: {
		fontSize: 16,
	},
	loadingContainer: {
		alignItems: "center",
		justifyContent: "center",
		padding: 20,
		width: "100%",
	},
	progressBar: {
		width: "80%",
		height: 4,
		marginBottom: 16,
	},
	loadingText: {
		fontSize: 18,
		textAlign: "center",
	},
	errorText: {
		fontSize: 18,
		textAlign: "center",
	},
	bottomSection: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingHorizontal: 20,
		paddingVertical: 20,
		marginTop: 0,
		width: "100%",
	},
	dateContainer: {
		flexDirection: "row",
		alignItems: "center",
	},
	todayText: {
		fontSize: 16,
		fontWeight: "600",
		marginRight: 8,
	},
	dateText: {
		fontSize: 16,
	},
	minMaxContainer: {
		alignItems: "flex-end",
	},
	minMaxText: {
		fontSize: 18,
		fontWeight: "500",
	},
	unitsToggleContainer: {
		alignItems: "center",
		justifyContent: "center",
		marginTop: 20,
		paddingHorizontal: 20,
		paddingVertical: 10,
	},
	segmentedButtons: {
		minWidth: 120,
	},
	fab: {
		position: "absolute",
		bottom: 24,
		right: 24,
	},
	descriptionSection: {
		alignItems: "center",
		marginTop: 12,
		marginBottom: 12,
		width: "100%",
	},
	windDescription: {
		fontSize: 14,
		marginTop: 6,
		textAlign: "center",
	},
	detailedInfoContainer: {
		marginTop: 12,
		width: "100%",
		paddingHorizontal: 20,
	},
	detailedInfoGrid: {
		flexDirection: "row",
		justifyContent: "space-between",
		width: "100%",
	},
	leftColumn: {
		flex: 1,
		marginRight: 15,
	},
	rightColumn: {
		flex: 1,
		marginLeft: 15,
	},
	infoRow: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 6,
	},
	infoText: {
		fontSize: 14,
		marginBottom: 6,
	},
});
