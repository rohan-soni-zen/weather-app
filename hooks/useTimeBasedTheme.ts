import { useColorScheme } from "@/hooks/useColorScheme";
import { useMemo } from "react";
import { ThemeColors, TimeBasedColors } from "@/constants/ThemeColors";

interface TimeBasedTheme {
	backgroundColor: string;
	backgroundSecondary: string;
	backgroundTertiary: string;
	textColor: string;
	textSecondary: string;
	textTertiary: string;
	accentColor: string;
	accentSecondary: string;
	accentTertiary: string;
	surfaceColor: string;
	surfaceSecondary: string;
	borderColor: string;
	borderSecondary: string;
	dividerColor: string;
	isDay: boolean;
}

export const useTimeBasedTheme = (): TimeBasedTheme => {
	const colorScheme = useColorScheme();
	const isDark = colorScheme === "dark";
	const baseColors = isDark ? ThemeColors.dark : ThemeColors.light;

	return useMemo(() => {
		const now = new Date();
		const hour = now.getHours();
		const isDay = hour >= 6 && hour < 18; // 6 AM to 6 PM is considered day

		// Get time-based color variations
		const timeColors = isDay ? TimeBasedColors.day : TimeBasedColors.night;
		const timeTheme = isDark ? timeColors.dark : timeColors.light;

		return {
			// Background colors with time-based variations
			backgroundColor: timeTheme.background,
			backgroundSecondary: timeTheme.backgroundSecondary,
			backgroundTertiary: baseColors.backgroundTertiary,
			
			// Text colors
			textColor: baseColors.text,
			textSecondary: baseColors.textSecondary,
			textTertiary: baseColors.textTertiary,
			
			// Accent colors with time-based variations
			accentColor: timeTheme.accent,
			accentSecondary: baseColors.accentSecondary,
			accentTertiary: baseColors.accentTertiary,
			
			// Surface colors
			surfaceColor: baseColors.surface,
			surfaceSecondary: baseColors.surfaceSecondary,
			
			// Border and divider colors
			borderColor: baseColors.border,
			borderSecondary: baseColors.borderSecondary,
			dividerColor: baseColors.divider,
			
			isDay,
		};
	}, [colorScheme]);
};
