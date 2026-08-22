import { useColorScheme } from 'react-native';
import { darkColors, lightColors, type ColorTokens, type ThemeMode } from '../constants/colors';
import { useThemeStore } from '../store/themeStore';

interface UseThemeResult {
  mode: ThemeMode;
  colors: ColorTokens;
  isDark: boolean;
}

export function useTheme(): UseThemeResult {
  const preference = useThemeStore((s) => s.preference);
  const systemScheme = useColorScheme();

  const mode: ThemeMode =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;

  const colors = mode === 'dark' ? darkColors : lightColors;

  return { mode, colors, isDark: mode === 'dark' };
}
