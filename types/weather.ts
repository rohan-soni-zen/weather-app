// OpenWeatherMap API Response Types

export interface WeatherCondition {
	id: number;
	main: string;
	description: string;
	icon: string;
}

export interface CurrentWeather {
	coord: {
		lon: number;
		lat: number;
	};
	weather: WeatherCondition[];
	base: string;
	main: {
		temp: number;
		feels_like: number;
		temp_min: number;
		temp_max: number;
		pressure: number;
		humidity: number;
		sea_level?: number;
		grnd_level?: number;
	};
	visibility: number;
	wind: {
		speed: number;
		deg: number;
		gust?: number;
	};
	rain?: {
		"1h"?: number;
		"3h"?: number;
	};
	snow?: {
		"1h"?: number;
		"3h"?: number;
	};
	clouds: {
		all: number;
	};
	dt: number;
	sys: {
		type?: number;
		id?: number;
		message?: number;
		country: string;
		sunrise: number;
		sunset: number;
	};
	timezone: number;
	id: number;
	name: string;
	cod: number;
}

export interface ForecastItem {
	dt: number;
	main: {
		temp: number;
		feels_like: number;
		temp_min: number;
		temp_max: number;
		pressure: number;
		sea_level: number;
		grnd_level: number;
		humidity: number;
		temp_kf: number;
	};
	weather: WeatherCondition[];
	clouds: {
		all: number;
	};
	wind: {
		speed: number;
		deg: number;
		gust?: number;
	};
	visibility: number;
	pop: number;
	rain?: {
		"3h": number;
	};
	snow?: {
		"3h": number;
	};
	sys: {
		pod: string; // 'd' for day, 'n' for night
	};
	dt_txt: string;
}

export interface ForecastResponse {
	cod: string;
	message: number;
	cnt: number;
	list: ForecastItem[];
	city: {
		id: number;
		name: string;
		coord: {
			lat: number;
			lon: number;
		};
		country: string;
		population: number;
		timezone: number;
		sunrise: number;
		sunset: number;
	};
}

// OneCall API Response (3.0 API)
export interface OneCallResponse {
	lat: number;
	lon: number;
	timezone: string;
	timezone_offset: number;
	current: {
		dt: number;
		sunrise: number;
		sunset: number;
		temp: number;
		feels_like: number;
		pressure: number;
		humidity: number;
		dew_point: number;
		uvi: number;
		clouds: number;
		visibility: number;
		wind_speed: number;
		wind_deg: number;
		wind_gust?: number;
		weather: WeatherCondition[];
		rain?: {
			"1h"?: number;
		};
		snow?: {
			"1h"?: number;
		};
	};
	hourly: Array<{
		dt: number;
		temp: number;
		feels_like: number;
		pressure: number;
		humidity: number;
		dew_point: number;
		uvi: number;
		clouds: number;
		visibility: number;
		wind_speed: number;
		wind_deg: number;
		wind_gust?: number;
		weather: WeatherCondition[];
		pop: number;
		rain?: {
			"1h"?: number;
		};
		snow?: {
			"1h"?: number;
		};
	}>;
	daily: Array<{
		dt: number;
		sunrise: number;
		sunset: number;
		moonrise: number;
		moonset: number;
		moon_phase: number;
		temp: {
			day: number;
			min: number;
			max: number;
			night: number;
			eve: number;
			morn: number;
		};
		feels_like: {
			day: number;
			night: number;
			eve: number;
			morn: number;
		};
		pressure: number;
		humidity: number;
		dew_point: number;
		wind_speed: number;
		wind_deg: number;
		wind_gust?: number;
		weather: WeatherCondition[];
		clouds: number;
		pop: number;
		rain?: number;
		snow?: number;
		uvi: number;
	}>;
}

// Simplified weather data for UI
export interface WeatherData {
	current: {
		temperature: number;
		feelsLike: number;
		tempMin: number;
		tempMax: number;
		description: string;
		icon: string;
		humidity: number;
		windSpeed: number;
		windDirection: number; // Wind direction in degrees
		pressure: number;
		visibility: number;
		uvIndex?: number;
		dewPoint?: number; // Dew point temperature
		sunrise: string;
		sunset: string;
	};
	forecast: Array<{
		date: string;
		time: string;
		temperature: number;
		feelsLike: number;
		description: string;
		icon: string;
		humidity: number;
		windSpeed: number;
		rainChance: number;
		rainAmount?: number;
		snowAmount?: number;
	}>;
	location: {
		name: string;
		country: string;
		coordinates: {
			lat: number;
			lon: number;
		};
	};
	lastUpdated: string;
}
