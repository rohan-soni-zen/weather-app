import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";
import {
	ActivityIndicator,
	Card,
	Chip,
	IconButton,
	List,
	Searchbar,
} from "react-native-paper";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useTimeBasedTheme } from "@/hooks/useTimeBasedTheme";
import { ThemeColors } from "@/constants/ThemeColors";

interface Location {
	id: string;
	name: string;
	country: string;
	state?: string;
	lat: number;
	lon: number;
	timestamp: number;
}

interface SearchResult {
	id: string;
	name: string;
	country: string;
	state?: string;
	lat: number;
	lon: number;
}

const STORAGE_KEY = "saved_locations";

export default function LocationsScreen() {
	const [searchQuery, setSearchQuery] = useState("");
	const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
	const [savedLocations, setSavedLocations] = useState<Location[]>([]);
	const [isSearching, setIsSearching] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const colorScheme = useColorScheme();
	const theme = useTimeBasedTheme();
	const isDark = colorScheme === 'dark';
	const colors = isDark ? ThemeColors.dark : ThemeColors.light;

	// Load saved locations on component mount
	useEffect(() => {
		loadSavedLocations();
	}, []);

	// Load saved locations from AsyncStorage
	const loadSavedLocations = async () => {
		try {
			const saved = await AsyncStorage.getItem(STORAGE_KEY);
			if (saved) {
				setSavedLocations(JSON.parse(saved));
			}
		} catch (error) {
			console.error("Error loading saved locations:", error);
		} finally {
			setIsLoading(false);
		}
	};

	// Save locations to AsyncStorage
	const saveLocations = async (locations: Location[]) => {
		try {
			await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
		} catch (error) {
			console.error("Error saving locations:", error);
		}
	};

	// Search for places using OpenStreetMap Nominatim API
	const searchPlaces = useCallback(async (query: string) => {
		if (query.length < 3) {
			setSearchResults([]);
			return;
		}

		setIsSearching(true);
		try {
			// Try OpenStreetMap Nominatim API first
			const response = await fetch(
				`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
					query
				)}&limit=10&addressdetails=1`,
				{
					headers: {
						Accept: "application/json",
						"User-Agent": "WeatherApp/1.0",
					},
				}
			);

			// Check if response is ok and content type is JSON
			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const contentType = response.headers.get("content-type");
			if (!contentType || !contentType.includes("application/json")) {
				throw new Error("Response is not JSON");
			}

			const text = await response.text();
			let data;

			try {
				data = JSON.parse(text);
			} catch (parseError) {
				console.error(
					"JSON Parse Error. Response text:",
					text.substring(0, 200)
				);
				throw new Error("Invalid JSON response from server");
			}

			// Check if data is an array
			if (!Array.isArray(data)) {
				console.error("Unexpected data format:", data);
				setSearchResults([]);
				return;
			}

			const results: SearchResult[] = data.map((item: any) => ({
				id: `${item.place_id}`,
				name: item.name || item.display_name.split(",")[0],
				country: item.address?.country || "",
				state: item.address?.state || item.address?.province || "",
				lat: parseFloat(item.lat),
				lon: parseFloat(item.lon),
			}));

			setSearchResults(results);
		} catch (error) {
			console.error("Error with OpenStreetMap API:", error);

			// Fallback: Try a simpler approach with mock data for common cities
			try {
				const mockResults = getMockSearchResults(query);
				if (mockResults.length > 0) {
					setSearchResults(mockResults);
					return;
				}
			} catch (fallbackError) {
				console.error("Fallback search also failed:", fallbackError);
			}

			setSearchResults([]);
		} finally {
			setIsSearching(false);
		}
	}, []);

	const getMockSearchResults = (query: string): SearchResult[] => {
		const commonCities = [
			{
				name: "New York",
				country: "United States",
				state: "New York",
				lat: 40.7128,
				lon: -74.006,
			},
			{
				name: "London",
				country: "United Kingdom",
				state: "England",
				lat: 51.5074,
				lon: -0.1278,
			},
			{
				name: "Tokyo",
				country: "Japan",
				state: "Tokyo",
				lat: 35.6762,
				lon: 139.6503,
			},
			{
				name: "Paris",
				country: "France",
				state: "Île-de-France",
				lat: 48.8566,
				lon: 2.3522,
			},
			{
				name: "Sydney",
				country: "Australia",
				state: "New South Wales",
				lat: -33.8688,
				lon: 151.2093,
			},
			{
				name: "Mumbai",
				country: "India",
				state: "Maharashtra",
				lat: 19.076,
				lon: 72.8777,
			},
			{
				name: "Toronto",
				country: "Canada",
				state: "Ontario",
				lat: 43.6532,
				lon: -79.3832,
			},
			{
				name: "Berlin",
				country: "Germany",
				state: "Berlin",
				lat: 52.52,
				lon: 13.405,
			},
			{
				name: "São Paulo",
				country: "Brazil",
				state: "São Paulo",
				lat: -23.5505,
				lon: -46.6333,
			},
			{
				name: "Moscow",
				country: "Russia",
				state: "Moscow",
				lat: 55.7558,
				lon: 37.6176,
			},
		];

		const queryLower = query.toLowerCase();
		return commonCities
			.filter(
				city =>
					city.name.toLowerCase().includes(queryLower) ||
					city.country.toLowerCase().includes(queryLower) ||
					city.state.toLowerCase().includes(queryLower)
			)
			.map((city, index) => ({
				id: `mock_${index}`,
				...city,
			}));
	};

	// Debounced search
	useEffect(() => {
		const timeoutId = setTimeout(() => {
			searchPlaces(searchQuery);
		}, 500);

		return () => clearTimeout(timeoutId);
	}, [searchQuery, searchPlaces]);

	// Add location to saved list
	const addLocation = (location: SearchResult) => {
		const newLocation: Location = {
			...location,
			timestamp: Date.now(),
		};

		// Check if location already exists
		const exists = savedLocations.some(
			saved => saved.lat === location.lat && saved.lon === location.lon
		);

		if (exists) {
			Alert.alert(
				"Location Already Saved",
				"This location is already in your saved list."
			);
			return;
		}

		const updatedLocations = [...savedLocations, newLocation];
		setSavedLocations(updatedLocations);
		saveLocations(updatedLocations);
		setSearchQuery("");
		setSearchResults([]);
	};

	// Remove location from saved list
	const removeLocation = (locationId: string) => {
		Alert.alert(
			"Remove Location",
			"Are you sure you want to remove this location?",
			[
				{ text: "Cancel", style: "cancel" },
				{
					text: "Remove",
					style: "destructive",
					onPress: () => {
						const updatedLocations = savedLocations.filter(
							location => location.id !== locationId
						);
						setSavedLocations(updatedLocations);
						saveLocations(updatedLocations);
					},
				},
			]
		);
	};

	// Render search result item
	const renderSearchResult = ({ item }: { item: SearchResult }) => (
		<List.Item
			title={item.name}
			description={`${item.state ? `${item.state}, ` : ""}${
				item.country
			}`}
			left={props => <List.Icon {...props} icon="map-marker" />}
			right={props => (
				<IconButton
					{...props}
					icon="plus"
					mode="contained"
					size={20}
					onPress={() => addLocation(item)}
				/>
			)}
			onPress={() => addLocation(item)}
			style={[
				styles.searchResultItem,
				{ borderBottomColor: colors.border }
			]}
			theme={{
				colors: {
					onSurface: theme.textColor,
					onSurfaceVariant: theme.textColor,
				},
			}}
		/>
	);

	// Render saved location item
	const renderSavedLocation = ({ item }: { item: Location }) => (
		<Card
			style={[
				styles.locationCard,
				{
					backgroundColor: colors.surface,
					borderColor: colors.border,
				},
			]}
			mode="outlined"
			onPress={() => {
				// Navigate to home page with location coordinates and refresh weather
				router.push({
					pathname: "/(tabs)",
					params: {
						lat: item.lat.toString(),
						lon: item.lon.toString(),
						locationName: item.name,
						refresh: "true",
						timestamp: Date.now().toString(), // Force refresh
					},
				});
			}}
		>
			<Card.Content>
				<View style={styles.locationHeader}>
					<View style={styles.locationInfo}>
						<ThemedText
							type="defaultSemiBold"
							style={[
								styles.locationName,
								{
									color: colors.text,
								},
							]}
						>
							{item.name}
						</ThemedText>
						<ThemedText
							style={[
								styles.locationDetails,
								{
									color: colors.textSecondary,
								},
							]}
						>
							{item.state ? `${item.state}, ` : ""}
							{item.country}
						</ThemedText>
						<Chip
							mode="outlined"
							compact
							style={[
								styles.coordinatesChip,
								{
									backgroundColor: colors.surfaceSecondary,
									borderColor: colors.borderSecondary,
								},
							]}
							textStyle={[
								styles.coordinatesText,
								{
									color: colors.text,
								},
							]}
						>
							{item.lat.toFixed(4)}, {item.lon.toFixed(4)}
						</Chip>
					</View>
					<IconButton
						icon="arrow-up-right"
						iconColor={theme.textColor}
						size={20}
						style={styles.arrowButton}
						onPress={() => {
							// Navigate to home page with location coordinates and refresh weather
							router.push({
								pathname: "/(tabs)",
								params: {
									lat: item.lat.toString(),
									lon: item.lon.toString(),
									locationName: item.name,
									refresh: "true",
									timestamp: Date.now().toString(), // Force refresh
								},
							});
						}}
					/>
					<IconButton
						icon="delete"
						iconColor={colors.error}
						size={20}
						style={styles.deleteButton}
						onPress={() => removeLocation(item.id)}
					/>
				</View>
			</Card.Content>
		</Card>
	);

	if (isLoading) {
		return (
			<ThemedView
				style={[
					styles.loadingContainer,
					{ backgroundColor: theme.backgroundColor },
				]}
			>
				<ActivityIndicator size="large" />
				<ThemedText style={styles.loadingText}>
					Loading saved locations...
				</ThemedText>
			</ThemedView>
		);
	}

	return (
		<ThemedView
			style={[
				styles.container,
				{ backgroundColor: theme.backgroundColor },
			]}
		>
			<ThemedView
				style={[
					styles.header,
					{ backgroundColor: theme.backgroundColor },
				]}
			>
				<ThemedText type="title" style={styles.title}>
					My Locations
				</ThemedText>
				<ThemedText style={styles.subtitle}>
					Search and save your favorite places
				</ThemedText>
			</ThemedView>

			{/* Search Bar with Integrated Suggestions */}
			<View style={styles.searchContainer}>
				<Searchbar
					placeholder="Search for a place..."
					onChangeText={setSearchQuery}
					value={searchQuery}
					style={[
						styles.searchBar,
						{
							backgroundColor: colors.surfaceSecondary,
						},
					]}
					icon="magnify"
					loading={isSearching}
					theme={{
						colors: {
							onSurface: colors.text,
							placeholder: colors.textTertiary,
							primary: theme.textColor,
							onPrimary: theme.backgroundColor,
						},
					}}
				/>

				{/* Integrated Search Results Dropdown */}
				{searchQuery.length > 0 && (
					<View
						style={[
							styles.searchDropdown,
							{
								backgroundColor: colors.surface,
								borderColor: colors.border,
							},
						]}
					>
						{isSearching ? (
							<View style={styles.searchingContainer}>
								<ActivityIndicator size="small" />
								<ThemedText style={styles.searchingText}>
									Searching...
								</ThemedText>
							</View>
						) : searchResults.length > 0 ? (
							<FlatList
								data={searchResults}
								renderItem={renderSearchResult}
								keyExtractor={item => item.id}
								style={styles.searchResultsList}
								showsVerticalScrollIndicator={false}
								keyboardShouldPersistTaps="handled"
							/>
						) : searchQuery.length >= 3 ? (
							<View style={styles.noResultsContainer}>
								<ThemedText style={styles.noResultsText}>
									No places found
								</ThemedText>
							</View>
						) : null}
					</View>
				)}
			</View>

			{/* Saved Locations */}
			<ThemedView
				style={[
					styles.savedLocationsContainer,
					{ backgroundColor: theme.backgroundColor },
				]}
			>
				<ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
					Saved Locations ({savedLocations.length})
				</ThemedText>
				{savedLocations.length === 0 ? (
					<ThemedView
						style={[
							styles.emptyState,
							{ backgroundColor: theme.backgroundColor },
						]}
					>
						<ThemedText style={styles.emptyStateText}>
							No saved locations yet. Search for a place above to
							get started!
						</ThemedText>
					</ThemedView>
				) : (
					<FlatList
						data={savedLocations}
						renderItem={renderSavedLocation}
						keyExtractor={item => item.id}
						style={styles.savedLocationsList}
						showsVerticalScrollIndicator={false}
						contentContainerStyle={styles.savedLocationsContent}
					/>
				)}
			</ThemedView>
		</ThemedView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		padding: 16,
		paddingTop: 60,
	},
	loadingContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},
	loadingText: {
		marginTop: 16,
		textAlign: "center",
	},
	header: {
		marginBottom: 24,
	},
	title: {
		fontSize: 28,
		marginBottom: 8,
	},
	subtitle: {
		fontSize: 16,
		opacity: 0.7,
	},
	searchContainer: {
		position: "relative",
		zIndex: 1000,
		marginBottom: 24,
	},
	searchBar: {
		elevation: 2,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
	},
	searchDropdown: {
		position: "absolute",
		top: "100%",
		left: 0,
		right: 0,
		borderRadius: 8,
		elevation: 8,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.15,
		shadowRadius: 8,
		maxHeight: 300,
		zIndex: 1001,
		borderWidth: 1,
		paddingVertical: 8,
	},
	sectionTitle: {
		fontSize: 18,
		marginBottom: 12,
	},
	searchingContainer: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		padding: 20,
	},
	searchingText: {
		marginLeft: 8,
		fontSize: 14,
		opacity: 0.8,
	},
	searchResultsList: {
		maxHeight: 300,
	},
	searchResultItem: {
		marginBottom: 0,
		borderRadius: 0,
		borderBottomWidth: 1,
		backgroundColor: "transparent",
		paddingVertical: 12,
		paddingHorizontal: 16,
	},
	noResultsContainer: {
		padding: 20,
		alignItems: "center",
		justifyContent: "center",
	},
	noResultsText: {
		textAlign: "center",
		opacity: 0.7,
		fontSize: 14,
		paddingVertical: 8,
	},
	savedLocationsContainer: {
		flex: 1,
	},
	savedLocationsList: {
		flex: 1,
	},
	savedLocationsContent: {
		paddingBottom: 20,
	},
	locationCard: {
		marginBottom: 16,
		borderRadius: 16,
		elevation: 4,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 8,
		borderWidth: 1,
	},
	locationHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
		padding: 4,
	},
	locationInfo: {
		flex: 1,
		marginRight: 16,
	},
	locationName: {
		fontSize: 18,
		fontWeight: "600",
		marginBottom: 6,
	},
	locationDetails: {
		fontSize: 15,
		opacity: 0.8,
		marginBottom: 10,
	},
	coordinatesChip: {
		alignSelf: "flex-start",
	},
	coordinatesText: {
		fontSize: 12,
	},
	arrowButton: {
		margin: 0,
		padding: 0,
		marginRight: 8,
	},
	deleteButton: {
		margin: 0,
		padding: 0,
	},
	emptyState: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: 40,
	},
	emptyStateText: {
		textAlign: "center",
		opacity: 0.6,
		lineHeight: 22,
	},
});
