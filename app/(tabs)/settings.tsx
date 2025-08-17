import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ThemeColors } from "@/constants/ThemeColors";
import { useTheme } from "@/contexts/ThemeContext";
import { useTimeBasedTheme } from "@/hooks/useTimeBasedTheme";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Switch, TouchableOpacity, View } from "react-native";

export default function SettingsScreen() {
	const theme = useTimeBasedTheme();
	const { themeMode, setThemeMode } = useTheme();
	const isDark =
		themeMode === "dark" ||
		(themeMode === "system" && theme.isDay === false);
	const colors = isDark ? ThemeColors.dark : ThemeColors.light;

	const handleThemeToggle = () => {
		// Toggle between light and dark, skipping system for now
		const newMode = themeMode === "dark" ? "light" : "dark";
		setThemeMode(newMode);
	};

	return (
		<ThemedView
			style={[
				styles.container,
				{ backgroundColor: theme.backgroundColor },
			]}
		>
			{/* Header */}
			<View style={styles.header}>
				<ThemedText style={styles.headerTitle}>Settings</ThemedText>
			</View>

			{/* Settings List */}
			<View style={styles.settingsList}>
				{/* Dark Theme Toggle */}
				<View
					style={[
						styles.settingItem,
						{ borderBottomColor: theme.borderColor },
					]}
				>
					<View
						style={[
							styles.iconContainer,
							{ backgroundColor: colors.surfaceSecondary },
						]}
					>
						<Ionicons
							name="moon"
							size={22}
							color={theme.textColor}
						/>
					</View>
					<View style={styles.settingContent}>
						<ThemedText style={styles.settingTitle}>
							Dark Theme
						</ThemedText>
						<ThemedText style={styles.settingSubtitle}>
							{themeMode === "system"
								? "Follow system"
								: themeMode === "dark"
								? "Always dark"
								: "Always light"}
						</ThemedText>
					</View>
					<Switch
						value={themeMode === "dark"}
						onValueChange={handleThemeToggle}
						trackColor={{
							false: colors.switchTrack,
							true: colors.switchActive,
						}}
						thumbColor={colors.switchThumb}
						ios_backgroundColor={colors.switchTrack}
					/>
				</View>

				{/* System Theme Option */}
				<TouchableOpacity
					style={[
						styles.settingItem,
						{ borderBottomColor: theme.borderColor },
					]}
					onPress={() => setThemeMode("system")}
				>
					<View
						style={[
							styles.iconContainer,
							{ backgroundColor: colors.surfaceSecondary },
						]}
					>
						<Ionicons
							name="settings"
							size={22}
							color={theme.textColor}
						/>
					</View>
					<View style={styles.settingContent}>
						<ThemedText style={styles.settingTitle}>
							Follow System
						</ThemedText>
						<ThemedText style={styles.settingSubtitle}>
							Use system theme setting
						</ThemedText>
					</View>
					<View style={styles.radioContainer}>
						<View
							style={[
								styles.radio,
								{
									borderColor: theme.textColor,
									backgroundColor:
										themeMode === "system"
											? theme.textColor
											: "transparent",
								},
							]}
						>
							{themeMode === "system" && (
								<View
									style={[
										styles.radioInner,
										{
											backgroundColor:
												theme.backgroundColor,
										},
									]}
								/>
							)}
						</View>
					</View>
				</TouchableOpacity>

				{/* About Option */}
				<TouchableOpacity
					style={[
						styles.settingItem,
						{ borderBottomColor: theme.borderColor },
					]}
					onPress={() => console.log("About pressed")}
				>
					<View
						style={[
							styles.iconContainer,
							{ backgroundColor: colors.surfaceSecondary },
						]}
					>
						<Ionicons
							name="information-circle"
							size={22}
							color={theme.textColor}
						/>
					</View>
					<View style={styles.settingContent}>
						<ThemedText style={styles.settingTitle}>
							About this app
						</ThemedText>
						<ThemedText style={styles.settingSubtitle}>
							Version 1.0.0
						</ThemedText>
					</View>
					<ThemedText
						style={[styles.chevron, { color: theme.textTertiary }]}
					>
						›
					</ThemedText>
				</TouchableOpacity>
			</View>
		</ThemedView>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	header: {
		paddingTop: 60,
		paddingHorizontal: 20,
		paddingBottom: 30,
	},
	headerTitle: {
		fontSize: 34,
		fontWeight: "700",
		letterSpacing: -0.5,
		lineHeight: 41,
	},
	settingsList: {
		flex: 1,
		paddingHorizontal: 20,
	},
	settingItem: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingVertical: 16,
		borderBottomWidth: 0.5,
	},
	iconContainer: {
		width: 32,
		height: 32,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 16,
	},
	settingContent: {
		flex: 1,
	},
	settingTitle: {
		fontSize: 17,
		fontWeight: "400",
		marginBottom: 2,
	},
	settingSubtitle: {
		fontSize: 15,
		opacity: 0.6,
	},
	chevron: {
		fontSize: 20,
		fontWeight: "300",
		marginLeft: 8,
	},
	radioContainer: {
		marginLeft: 8,
	},
	radio: {
		width: 20,
		height: 20,
		borderRadius: 10,
		borderWidth: 2,
		alignItems: "center",
		justifyContent: "center",
	},
	radioInner: {
		width: 8,
		height: 8,
		borderRadius: 4,
	},
});
