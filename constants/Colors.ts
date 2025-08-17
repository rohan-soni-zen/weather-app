/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { ThemeColors } from './ThemeColors';

const tintColorLight = ThemeColors.light.primary;
const tintColorDark = ThemeColors.dark.primary;

export const Colors = {
  light: {
    text: ThemeColors.light.text,
    background: ThemeColors.light.background,
    tint: tintColorLight,
    icon: ThemeColors.light.icon,
    tabIconDefault: ThemeColors.light.icon,
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: ThemeColors.dark.text,
    background: ThemeColors.dark.background,
    tint: tintColorDark,
    icon: ThemeColors.dark.icon,
    tabIconDefault: ThemeColors.dark.icon,
    tabIconSelected: tintColorDark,
  },
};
