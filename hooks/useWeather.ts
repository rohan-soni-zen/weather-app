import { API_CONFIG, WEATHER_ENDPOINTS } from "@/config/api";
import {
	CurrentWeather,
	ForecastResponse,
	OneCallResponse,
	WeatherData,
} from "@/types/weather";
import { useQuery, useQueryClient } from "@tanstack/react-query";

interface LocationCoords {
	lat: number;
	lon: number;
}

interface WeatherParams {
	lat: number;
	lon: number;
	units?: string;
	lang?: string;
}

// Helper function to build API URL
const buildWeatherUrl = (endpoint: string, params: WeatherParams): string => {
	const searchParams = new URLSearchParams({
		lat: params.lat.toString(),
		lon: params.lon.toString(),
		appid: API_CONFIG.OPENWEATHER_API_KEY,
		units: params.units || API_CONFIG.UNITS,
		lang: params.lang || API_CONFIG.LANG,
	});

	return `${
		API_CONFIG.OPENWEATHER_BASE_URL
	}${endpoint}?${searchParams.toString()}`;
};

// Helper function to transform API response to simplified format
const transformWeatherData = (
	current: CurrentWeather,
	forecast: ForecastResponse,
	oneCall?: OneCallResponse
): WeatherData => {
	const formatTime = (timestamp: number) => {
		return new Date(timestamp * 1000).toLocaleTimeString("en-US", {
			hour: "2-digit",
			minute: "2-digit",
			hour12: true,
		});
	};

	const formatDate = (timestamp: number) => {
		return new Date(timestamp * 1000).toLocaleDateString("en-US", {
			weekday: "short",
			month: "short",
			day: "numeric",
		});
	};

	return {
		current: {
			temperature: Math.round(current.main.temp),
			feelsLike: Math.round(current.main.feels_like),
			tempMin: current.main.temp_min,
			tempMax: current.main.temp_max,
			description: current.weather[0]?.description || "Unknown",
			icon: current.weather[0]?.icon || "01d",
			humidity: current.main.humidity,
			windSpeed: Math.round(current.wind.speed),
			windDirection: current.wind.deg,
			pressure: current.main.pressure,
			visibility: Math.round(current.visibility / 1000), // Convert to km
			uvIndex: oneCall?.current.uvi,
			dewPoint: oneCall?.current.dew_point,
			sunrise: formatTime(current.sys.sunrise),
			sunset: formatTime(current.sys.sunset),
		},
		forecast: forecast.list.slice(0, 24).map(item => ({
			date: formatDate(item.dt),
			time: formatTime(item.dt),
			temperature: Math.round(item.main.temp),
			feelsLike: Math.round(item.main.feels_like),
			description: item.weather[0]?.description || "Unknown",
			icon: item.weather[0]?.icon || "01d",
			humidity: item.main.humidity,
			windSpeed: Math.round(item.wind.speed),
			rainChance: Math.round(item.pop * 100),
			rainAmount: item.rain?.["3h"],
			snowAmount: item.snow?.["3h"],
		})),
		location: {
			name: current.name,
			country: current.sys.country,
			coordinates: {
				lat: current.coord.lat,
				lon: current.coord.lon,
			},
		},
		lastUpdated: new Date().toLocaleString(),
	};
};

export const useWeather = (
	location: LocationCoords | null,
	units: string = "metric"
) => {
	const queryClient = useQueryClient();

	// Current weather query
	const currentWeatherQuery = useQuery({
		queryKey: ["weather", "current", location?.lat, location?.lon, units],
		queryFn: async (): Promise<CurrentWeather> => {
			if (!location) throw new Error("Location not available");

			const url = buildWeatherUrl(WEATHER_ENDPOINTS.CURRENT, {
				...location,
				units,
			});
			console.log("🌤️ Current Weather API Call:", url);
			const response = await fetch(url);

			if (!response.ok) {
				throw new Error(`Weather API error: ${response.status}`);
			}

			const data = await response.json();
			console.dir("🌤️ Current Weather API Response:", { depth: null });
			console.dir(data, { depth: null });
			return data;
		},
		enabled: !!location,
		staleTime: 5 * 60 * 1000, // 5 minutes
		gcTime: 10 * 60 * 1000, // 10 minutes
	});

	// Forecast query
	const forecastQuery = useQuery({
		queryKey: ["weather", "forecast", location?.lat, location?.lon, units],
		queryFn: async (): Promise<ForecastResponse> => {
			if (!location) throw new Error("Location not available");

			const url = buildWeatherUrl(WEATHER_ENDPOINTS.FORECAST, {
				...location,
				units,
			});
			console.log("📅 Forecast API Call:", url);
			const response = await fetch(url);

			if (!response.ok) {
				throw new Error(`Forecast API error: ${response.status}`);
			}

			const data = await response.json();
			console.dir("📅 Forecast API Response:", { depth: null });
			console.dir(data, { depth: null });
			return data;
		},
		enabled: !!location,
		staleTime: 15 * 60 * 1000, // 15 minutes
		gcTime: 30 * 60 * 1000, // 30 minutes
	});

	// OneCall API query for detailed data (optional)
	const oneCallQuery = useQuery({
		queryKey: ["weather", "onecall", location?.lat, location?.lon, units],
		queryFn: async (): Promise<OneCallResponse> => {
			if (!location) throw new Error("Location not available");

			const url = buildWeatherUrl(WEATHER_ENDPOINTS.ONECALL, {
				...location,
				units,
			});
			console.log("🌍 OneCall API Call:", url);
			const response = await fetch(url);

			if (!response.ok) {
				throw new Error(`OneCall API error: ${response.status}`);
			}

			const data = await response.json();
			console.dir("🌍 OneCall API Response:", { depth: null });
			console.dir(data, { depth: null });
			return data;
		},
		enabled: !!location,
		staleTime: 15 * 60 * 1000, // 15 minutes
		gcTime: 30 * 60 * 1000, // 30 minutes
	});

	// Combined weather data
	const weatherData: WeatherData | undefined =
		currentWeatherQuery.data && forecastQuery.data
			? transformWeatherData(
					currentWeatherQuery.data,
					forecastQuery.data,
					oneCallQuery.data
			  )
			: undefined;

	// Refresh weather data
	const refreshWeather = async () => {
		if (!location) return;

		await Promise.all([
			currentWeatherQuery.refetch(),
			forecastQuery.refetch(),
			oneCallQuery.refetch(),
		]);
	};

	// Manual fetch weather (useful for FAB or pull-to-refresh)
	const fetchWeather = async () => {
		if (!location) throw new Error("Location not available");

		const [currentResult, forecastResult, oneCallResult] =
			await Promise.all([
				currentWeatherQuery.refetch(),
				forecastQuery.refetch(),
				oneCallQuery.refetch(),
			]);

		if (currentResult.data && forecastResult.data) {
			const transformedData = transformWeatherData(
				currentResult.data,
				forecastResult.data,
				oneCallResult.data
			);

			// Update cache with fresh data
			queryClient.setQueryData(
				["weather", "combined", location.lat, location.lon, units],
				transformedData
			);
		}

		return weatherData;
	};

	const isLoading =
		currentWeatherQuery.isFetching ||
		forecastQuery.isFetching ||
		oneCallQuery.isFetching;

	const error =
		currentWeatherQuery.error || forecastQuery.error || oneCallQuery.error;

	return {
		weather: weatherData,
		loading: isLoading,
		error: error?.message || null,
		refreshWeather,
		fetchWeather,
		refetch: refreshWeather,
		// Raw data if needed
		currentWeather: currentWeatherQuery.data,
		forecast: forecastQuery.data,
		oneCall: oneCallQuery.data,
	};
};
