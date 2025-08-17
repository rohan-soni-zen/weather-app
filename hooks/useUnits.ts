import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

export type Units = "metric" | "imperial";

const UNITS_STORAGE_KEY = "@weather_app_units";

export const useUnits = () => {
	const [units, setUnits] = useState<Units>("metric");
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		loadUnits();
	}, []);

	const loadUnits = async () => {
		try {
			const savedUnits = await AsyncStorage.getItem(UNITS_STORAGE_KEY);
			if (
				savedUnits &&
				(savedUnits === "metric" || savedUnits === "imperial")
			) {
				setUnits(savedUnits as Units);
			}
		} catch (error) {
			console.log("Error loading units:", error);
		} finally {
			setIsLoading(false);
		}
	};

	const toggleUnits = async () => {
		const newUnits: Units = units === "metric" ? "imperial" : "metric";
		setUnits(newUnits);

		try {
			await AsyncStorage.setItem(UNITS_STORAGE_KEY, newUnits);
		} catch (error) {
			console.log("Error saving units:", error);
		}
	};

	const getUnitSymbol = () => {
		return units === "metric" ? "°C" : "°F";
	};

	const getSpeedUnit = () => {
		return units === "metric" ? "m/s" : "mph";
	};

	return {
		units,
		toggleUnits,
		getUnitSymbol,
		getSpeedUnit,
		isLoading,
	};
};
