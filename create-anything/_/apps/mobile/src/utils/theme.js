import { useColorScheme } from 'react-native';

export const useTheme = () => {
  const colorScheme = useColorScheme();
  
  const colors = {
    light: {
      background: '#FFFFFF',
      surface: '#FFFFFF',
      surfaceSecondary: '#F5F5F5',
      surfaceElevated: '#FFFFFF',
      text: '#070728',
      textSecondary: '#8E8E99',
      textTertiary: 'rgba(7, 7, 40, 0.5)',
      border: '#E5E7EB',
      
      // Card colors
      cardPrimary: '#E7D8FF',
      cardSecondary: '#CDECF8',
      cardTertiary: '#FBD1D4',
      cardAccent: '#F0F9FF',
      
      // Button colors
      primaryButton: '#070728',
      primaryButtonText: '#FFFFFF',
      secondaryButton: '#F0F0F0',
      secondaryButtonText: '#070728',
      
      // Status colors
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
    },
    dark: {
      background: '#121212',
      surface: '#1E1E1E',
      surfaceSecondary: '#262626',
      surfaceElevated: '#2A2A2A',
      text: 'rgba(255, 255, 255, 0.87)',
      textSecondary: 'rgba(255, 255, 255, 0.6)',
      textTertiary: 'rgba(255, 255, 255, 0.38)',
      border: '#333333',
      
      // Card colors (dark mode - desaturated)
      cardPrimary: '#2A2240',
      cardSecondary: '#1F3A44',
      cardTertiary: '#3A2426',
      cardAccent: '#1A2A3A',
      
      // Button colors
      primaryButton: '#FFFFFF',
      primaryButtonText: '#121212',
      secondaryButton: '#333333',
      secondaryButtonText: 'rgba(255, 255, 255, 0.87)',
      
      // Status colors
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
    }
  };
  
  return {
    colors: colors[colorScheme] || colors.light,
    isDark: colorScheme === 'dark'
  };
};
