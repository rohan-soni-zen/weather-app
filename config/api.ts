export const API_CONFIG = {
	OPENWEATHER_API_KEY: "180c1cf1f6bb4adf863a20f42b2732af",
	OPENWEATHER_BASE_URL: "https://api.openweathermap.org/data/2.5",
	UNITS: "metric", // metric, imperial, or kelvin
	LANG: "en", // language for weather descriptions
} as const;

export const WEATHER_ENDPOINTS = {
	CURRENT: "/weather",
	FORECAST: "/forecast",
	ONECALL: "/onecall", // 3.0 API for detailed current + hourly + daily
} as const;
