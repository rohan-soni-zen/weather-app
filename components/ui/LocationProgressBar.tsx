import React from 'react';
import { StyleSheet } from 'react-native';
import { ProgressBar } from 'react-native-paper';
import { useTimeBasedTheme } from '@/hooks/useTimeBasedTheme';
import { ThemeColors } from '@/constants/ThemeColors';

interface LocationProgressBarProps {
	visible: boolean;
}

export const LocationProgressBar: React.FC<LocationProgressBarProps> = ({ visible }) => {
	const theme = useTimeBasedTheme();
	const isDark = theme.isDay === false;
	const colors = isDark ? ThemeColors.dark : ThemeColors.light;

	if (!visible) return null;

	return (
		<ProgressBar
			indeterminate
			visible={visible}
			style={[styles.progressBar, { shadowColor: colors.primary }]}
			color={colors.primary}
		/>
	);
};

const styles = StyleSheet.create({
	progressBar: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		zIndex: 1000,
		height: 4,
		elevation: 8,
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.3,
		shadowRadius: 4,
	},
});
