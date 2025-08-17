import { CurrentLocation } from "@/hooks/useLocationQuery";
import { useWeather } from "@/hooks/useWeather";
import { useTimeBasedTheme } from "@/hooks/useTimeBasedTheme";
import { ThemeColors, WeatherColors } from "@/constants/ThemeColors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface WeatherExampleProps {
	location: CurrentLocation | null;
}

// Helper function to convert wind direction degrees to cardinal direction
const getWindDirection = (degrees: number): string => {
	const directions = [
		"N",
		"NNE",
		"NE",
		"ENE",
		"E",
		"ESE",
		"SE",
		"SSE",
		"S",
		"SSW",
		"SW",
		"WSW",
		"W",
		"WNW",
		"NW",
		"NNW",
	];
	const index = Math.round(degrees / 22.5) % 16;
	return directions[index];
};

// Helper function to get wind description based on speed
const getWindDescription = (speed: number): string => {
	if (speed < 0.5) return "Calm";
	if (speed < 1.5) return "Light air";
	if (speed < 3.3) return "Light breeze";
	if (speed < 5.5) return "Gentle breeze";
	if (speed < 8.0) return "Moderate breeze";
	if (speed < 10.8) return "Fresh breeze";
	if (speed < 13.9) return "Strong breeze";
	if (speed < 17.2) return "Near gale";
	if (speed < 20.8) return "Gale";
	if (speed < 24.5) return "Strong gale";
	return "Storm";
};

// Helper function to map weather icons to Ionicons
const getWeatherIcon = (
	iconCode: string,
	isDay: boolean
): { name: keyof typeof Ionicons.glyphMap; color: string } => {
	const iconMap: Record<
		string,
		{ name: keyof typeof Ionicons.glyphMap; color: string }
	> = {
		"01d": { name: "sunny", color: WeatherColors.clear.day }, // clear sky day
		"01n": { name: "moon", color: WeatherColors.clear.night }, // clear sky night
		"02d": { name: "partly-sunny", color: WeatherColors.clear.day }, // few clouds day
		"02n": { name: "partly-sunny", color: WeatherColors.clear.night }, // few clouds night
		"03d": { name: "cloudy", color: WeatherColors.cloudy.day }, // scattered clouds
		"03n": { name: "cloudy", color: WeatherColors.cloudy.night }, // scattered clouds
		"04d": { name: "cloudy", color: WeatherColors.cloudy.day }, // broken clouds
		"04n": { name: "cloudy", color: WeatherColors.cloudy.night }, // broken clouds
		"09d": { name: "rainy", color: WeatherColors.rainy.day }, // shower rain
		"09n": { name: "rainy", color: WeatherColors.rainy.night }, // shower rain
		"10d": { name: "rainy", color: WeatherColors.rainy.day }, // rain
		"10n": { name: "rainy", color: WeatherColors.rainy.night }, // rain
		"11d": { name: "thunderstorm", color: WeatherColors.stormy.day }, // thunderstorm
		"11n": { name: "thunderstorm", color: WeatherColors.stormy.night }, // thunderstorm
		"13d": { name: "snow", color: WeatherColors.snowy.day }, // snow
		"13n": { name: "snow", color: WeatherColors.snowy.night }, // snow
		"50d": { name: "water", color: WeatherColors.cloudy.day }, // mist
		"50n": { name: "water", color: WeatherColors.cloudy.night }, // mist
	};

	return iconMap[iconCode] || { name: "cloudy", color: WeatherColors.cloudy.day };
};

export const WeatherExample: React.FC<WeatherExampleProps> = ({ location }) => {
	const { weather, loading, error, refreshWeather } = useWeather(
		location ? { lat: location.latitude, lon: location.longitude } : null
	);
	const theme = useTimeBasedTheme();
	const isDark = theme.isDay === false;
	const colors = isDark ? ThemeColors.dark : ThemeColors.light;

	if (!location) {
		return (
			<View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
				<Text style={[styles.message, { color: theme.textTertiary }]}>Location not available</Text>
			</View>
		);
	}

	if (loading) {
		return (
			<View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
				<Text style={[styles.message, { color: theme.textTertiary }]}>Loading weather...</Text>
			</View>
		);
	}

	if (error) {
		return (
			<View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
				<Text style={[styles.errorMessage, { color: colors.error }]}>Error: {error}</Text>
			</View>
		);
	}

	if (!weather) {
		return (
			<View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
				<Text style={[styles.message, { color: theme.textTertiary }]}>No weather data available</Text>
			</View>
		);
	}

	return (
		<View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
			<Text style={[styles.title, { color: theme.textColor }]}>Current Weather</Text>

			<View style={[styles.weatherCard, { 
				backgroundColor: theme.surfaceColor,
				borderColor: theme.borderColor
			}]}>
				{/* Main weather info with icon and temperature */}
				<View style={styles.mainWeatherRow}>
					<View style={styles.weatherIconContainer}>
						<Ionicons
							name={getWeatherIcon(weather.current.icon, theme.isDay).name}
							size={60}
							color={getWeatherIcon(weather.current.icon, theme.isDay).color}
						/>
					</View>
					<View style={styles.temperatureContainer}>
						<Text style={[styles.temperature, { color: theme.textColor }]}>
							{weather.current.temperature}°C
						</Text>
					</View>
				</View>

				{/* Description and feels like below temperature */}
				<View style={styles.descriptionSection}>
					<Text style={[styles.feelsLike, { color: theme.textSecondary }]}>
						Feels like {weather.current.feelsLike}°C
					</Text>
					<Text style={[styles.description, { color: theme.textColor }]}>
						{weather.current.description}
					</Text>
					<Text style={[styles.windDescription, { color: theme.textTertiary }]}>
						{getWindDescription(weather.current.windSpeed)}
					</Text>
				</View>

				{/* Detailed weather information in two columns */}
				<View style={styles.detailedInfoContainer}>
					<View style={[styles.orangeSeparator, { backgroundColor: theme.accentTertiary }]} />

					<View style={styles.detailedInfoGrid}>
						{/* Left Column */}
						<View style={styles.leftColumn}>
							<View style={styles.infoRow}>
								<Ionicons
									name="airplane"
									size={16}
									color={theme.textSecondary}
								/>
								<Text style={[styles.infoText, { color: theme.textSecondary }]}>
									{weather.current.windSpeed}m/s{" "}
									{getWindDirection(
										weather.current.windDirection
									)}
								</Text>
							</View>
							<Text style={[styles.infoText, { color: theme.textSecondary }]}>
								Humidity: {weather.current.humidity}%
							</Text>
							{weather.current.dewPoint && (
								<Text style={[styles.infoText, { color: theme.textSecondary }]}>
									Dew point:{" "}
									{Math.round(weather.current.dewPoint)}°C
								</Text>
							)}
						</View>

						{/* Right Column */}
						<View style={styles.rightColumn}>
							<View style={styles.infoRow}>
								<Ionicons
									name="checkmark-circle"
									size={16}
									color={theme.textSecondary}
								/>
								<Text style={[styles.infoText, { color: theme.textSecondary }]}>
									{weather.current.pressure}hPa
								</Text>
							</View>
							{weather.current.uvIndex !== undefined && (
								<Text style={[styles.infoText, { color: theme.textSecondary }]}>
									UV: {weather.current.uvIndex}
								</Text>
							)}
							<Text style={[styles.infoText, { color: theme.textSecondary }]}>
								Visibility: {weather.current.visibility}km
							</Text>
						</View>
					</View>
				</View>
			</View>

			<Text style={[styles.subtitle, { color: theme.textColor }]}>Forecast (Next 24h)</Text>
			<View style={styles.forecastContainer}>
				{weather.forecast.slice(0, 8).map((item, index) => (
					<View key={index} style={[styles.forecastItem, { 
						backgroundColor: theme.surfaceSecondary,
						borderColor: theme.borderColor
					}]}>
						<Text style={[styles.forecastTime, { color: theme.textColor }]}>{item.time}</Text>
						<Text style={[styles.forecastTemp, { color: theme.accentColor }]}>
							{item.temperature}°C
						</Text>
						<Text style={[styles.forecastDesc, { color: theme.textSecondary }]}>
							{item.description}
						</Text>
						<Text style={[styles.forecastRain, { color: theme.accentSecondary }]}>
							Rain: {item.rainChance}%
						</Text>
					</View>
				))}
			</View>

			<Text style={[styles.lastUpdated, { color: theme.textTertiary }]}>
				Last updated: {weather.lastUpdated}
			</Text>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		padding: 20,
		backgroundColor: "#fff",
	},
	title: {
		fontSize: 24,
		fontWeight: "bold",
		marginBottom: 16,
		textAlign: "center",
	},
	subtitle: {
		fontSize: 20,
		fontWeight: "600",
		marginTop: 24,
		marginBottom: 16,
		textAlign: "center",
	},
	weatherCard: {
		padding: 20,
		borderRadius: 12,
		borderWidth: 1,
		alignItems: "center",
	},
	temperature: {
		fontSize: 48,
		fontWeight: "bold",
		marginBottom: 8,
	},
	description: {
		fontSize: 18,
		marginBottom: 8,
		textTransform: "capitalize",
		textAlign: "center",
	},
	details: {
		fontSize: 14,
		marginBottom: 4,
	},
	forecastContainer: {
		flexDirection: "row",
		flexWrap: "wrap",
		justifyContent: "space-between",
	},
	forecastItem: {
		padding: 12,
		borderRadius: 8,
		borderWidth: 1,
		width: "48%",
		marginBottom: 12,
		alignItems: "center",
	},
	forecastTime: {
		fontSize: 12,
		fontWeight: "600",
		marginBottom: 4,
	},
	forecastTemp: {
		fontSize: 16,
		fontWeight: "bold",
		marginBottom: 4,
	},
	forecastDesc: {
		fontSize: 10,
		marginBottom: 4,
		textAlign: "center",
		textTransform: "capitalize",
	},
	forecastRain: {
		fontSize: 10,
		fontWeight: "500",
	},
	lastUpdated: {
		fontSize: 12,
		textAlign: "center",
		marginTop: 20,
		fontStyle: "italic",
	},
	message: {
		fontSize: 16,
		textAlign: "center",
	},
	errorMessage: {
		fontSize: 16,
		textAlign: "center",
	},
	mainWeatherRow: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 20,
		width: "100%",
		justifyContent: "center",
	},
	weatherIconContainer: {
		marginRight: 20,
	},
	temperatureContainer: {
		// No specific styles needed for this container, just for layout
	},
	descriptionSection: {
		marginBottom: 20,
		alignItems: "center",
		width: "100%",
	},
	feelsLike: {
		fontSize: 16,
		color: "#495057",
		marginBottom: 8,
		textAlign: "center",
	},
	windDescription: {
		fontSize: 14,
		color: "#495057",
		textAlign: "center",
	},
	detailedInfoContainer: {
		marginTop: 20,
		width: "100%",
	},
	orangeSeparator: {
		height: 2,
		backgroundColor: "#ff9800",
		marginBottom: 20,
		width: "100%",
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
		marginBottom: 8,
	},
	infoText: {
		fontSize: 14,
		color: "#495057",
		marginLeft: 8,
	},
});
