/**
 * Modern Weather App Theme Colors
 * Designed with weather-appropriate aesthetics and modern design principles
 */

export const ThemeColors = {
  light: {
    // Primary colors - Sky blues and weather tones
    primary: '#0EA5E9',        // Bright sky blue
    primaryLight: '#38BDF8',   // Lighter sky blue
    primaryDark: '#0284C7',    // Deeper sky blue
    
    // Background colors - Clean and airy
    background: '#FFFFFF',      // Pure white
    backgroundSecondary: '#F8FAFC', // Very light gray-blue
    backgroundTertiary: '#F1F5F9', // Light gray-blue
    
    // Surface colors - Cards and containers
    surface: '#FFFFFF',         // White surface
    surfaceSecondary: '#F8FAFC', // Light surface
    surfaceTertiary: '#F1F5F9', // Subtle surface
    
    // Text colors - High contrast for readability
    text: '#0F172A',           // Dark slate
    textSecondary: '#475569',  // Medium slate
    textTertiary: '#64748B',   // Light slate
    textInverse: '#FFFFFF',    // White text
    
    // Accent colors - Weather and nature inspired
    accent: '#06B6D4',         // Cyan
    accentSecondary: '#10B981', // Emerald
    accentTertiary: '#F59E0B', // Amber
    
    // Status colors
    success: '#10B981',        // Green
    warning: '#F59E0B',        // Amber
    error: '#EF4444',          // Red
    info: '#3B82F6',           // Blue
    
    // Border and divider colors
    border: '#E2E8F0',         // Light gray
    borderSecondary: '#CBD5E1', // Medium gray
    divider: '#F1F5F9',        // Very light gray
    
    // Weather-specific colors
    sunny: '#FBBF24',          // Warm yellow
    cloudy: '#94A3B8',         // Cool gray
    rainy: '#60A5FA',          // Blue
    snowy: '#E0E7FF',          // Light indigo
    stormy: '#7C3AED',         // Purple
    
    	// Interactive elements
	switchTrack: '#E2E8F0',    // Light gray
	switchThumb: '#FFFFFF',    // White
	switchActive: '#0EA5E9',   // Primary blue
	
	// Icon colors
	icon: '#64748B',           // Medium slate
  },
  
  dark: {
    // Primary colors - Deep blues and atmospheric tones
    primary: '#0EA5E9',        // Bright sky blue (same for consistency)
    primaryLight: '#38BDF8',   // Lighter sky blue
    primaryDark: '#0284C7',    // Deeper sky blue
    
    // Background colors - Deep and atmospheric
    background: '#0F172A',     // Dark slate
    backgroundSecondary: '#1E293B', // Darker slate
    backgroundTertiary: '#334155', // Medium slate
    
    // Surface colors - Cards and containers
    surface: '#1E293B',        // Dark surface
    surfaceSecondary: '#334155', // Medium surface
    surfaceTertiary: '#475569', // Light surface
    
    // Text colors - High contrast for readability
    text: '#F8FAFC',           // Light slate
    textSecondary: '#E2E8F0',  // Medium light slate
    textTertiary: '#CBD5E1',   // Light gray
    textInverse: '#0F172A',    // Dark text
    
    // Accent colors - Weather and nature inspired
    accent: '#06B6D4',         // Cyan
    accentSecondary: '#10B981', // Emerald
    accentTertiary: '#F59E0B', // Amber
    
    // Status colors
    success: '#10B981',        // Green
    warning: '#F59E0B',        // Amber
    error: '#EF4444',          // Red
    info: '#3B82F6',           // Blue
    
    // Border and divider colors
    border: '#334155',         // Medium slate
    borderSecondary: '#475569', // Light slate
    divider: '#1E293B',        // Dark slate
    
    // Weather-specific colors
    sunny: '#FBBF24',          // Warm yellow
    cloudy: '#94A3B8',         // Cool gray
    rainy: '#60A5FA',          // Blue
    snowy: '#E0E7FF',          // Light indigo
    stormy: '#7C3AED',         // Purple
    
    	// Interactive elements
	switchTrack: '#475569',    // Medium slate
	switchThumb: '#FFFFFF',    // White
	switchActive: '#0EA5E9',   // Primary blue
	
	// Icon colors
	icon: '#9BA1A6',           // Light gray
  }
};

// Time-based theme variations
export const TimeBasedColors = {
  day: {
    light: {
      background: '#E0F2FE',   // Very light blue sky
      backgroundSecondary: '#F0F9FF', // Lighter blue sky
      accent: '#0284C7',       // Deeper blue for day
    },
    dark: {
      background: '#0C4A6E',   // Deep blue sky
      backgroundSecondary: '#075985', // Darker blue sky
      accent: '#38BDF8',       // Bright blue for day
    }
  },
  night: {
    light: {
      background: '#1E293B',   // Dark slate for night
      backgroundSecondary: '#334155', // Medium slate
      accent: '#7C3AED',       // Purple for night
    },
    dark: {
      background: '#020617',   // Very dark for night
      backgroundSecondary: '#0F172A', // Dark slate
      accent: '#8B5CF6',       // Light purple for night
    }
  }
};

// Weather condition colors
export const WeatherColors = {
  clear: {
    day: '#FBBF24',    // Sunny yellow
    night: '#FCD34D',  // Light yellow
  },
  cloudy: {
    day: '#94A3B8',    // Cool gray
    night: '#CBD5E1',  // Light gray
  },
  rainy: {
    day: '#60A5FA',    // Blue
    night: '#3B82F6',  // Darker blue
  },
  snowy: {
    day: '#E0E7FF',    // Light indigo
    night: '#C7D2FE',  // Lighter indigo
  },
  stormy: {
    day: '#7C3AED',    // Purple
    night: '#6D28D9',  // Darker purple
  }
};
