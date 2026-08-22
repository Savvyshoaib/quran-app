/**
 * Color tokens sampled from the reference "Deen Muslim" screenshots:
 * warm cream background, amber/gold gradient hero, dark warm-brown text.
 * No green — the spec's "deep green primary" is intentionally dropped in favor
 * of the screenshots' actual amber/gold identity (see plan for rationale).
 */
export interface ColorTokens {
  background: string;
  backgroundAlt: string;
  surface: string;
  card: string;
  cardMuted: string;

  heroGradientStart: string;
  heroGradientEnd: string;

  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textOnAccent: string;
  textOnDark: string;

  primary: string;
  primaryMuted: string;
  accentGold: string;

  border: string;
  divider: string;

  success: string;
  error: string;
  warning: string;

  tabActive: string;
  tabInactive: string;

  overlay: string;
  shadow: string;
}

export const lightColors: ColorTokens = {
  background: '#FBF6EC',
  backgroundAlt: '#F6EFE1',
  surface: '#FFFFFF',
  card: '#F7F1E4',
  cardMuted: '#EFE6D2',

  heroGradientStart: '#F3B65C',
  heroGradientEnd: '#C97B34',

  textPrimary: '#2B2013',
  textSecondary: '#8A7C68',
  textTertiary: '#B3A791',
  textOnAccent: '#2B2013',
  textOnDark: '#FBF6EC',

  primary: '#C97B34',
  primaryMuted: '#E8B074',
  accentGold: '#C9992F',

  border: '#E9DFC8',
  divider: '#EEE5D2',

  success: '#4C7A5B',
  error: '#B3483A',
  warning: '#C9992F',

  tabActive: '#B4652A',
  tabInactive: '#B3A791',

  overlay: 'rgba(43, 32, 19, 0.45)',
  shadow: 'rgba(43, 32, 19, 0.12)',
} as const;

export const darkColors: ColorTokens = {
  background: '#181410',
  backgroundAlt: '#1F1A14',
  surface: '#231D16',
  card: '#241E17',
  cardMuted: '#2C251C',

  heroGradientStart: '#B9803F',
  heroGradientEnd: '#7A4C22',

  textPrimary: '#F3ECDD',
  textSecondary: '#B7A98F',
  textTertiary: '#8A7C68',
  textOnAccent: '#1B1710',
  textOnDark: '#F3ECDD',

  primary: '#D79A4C',
  primaryMuted: '#8A6432',
  accentGold: '#D9AE5C',

  border: '#332B20',
  divider: '#2C2519',

  success: '#6FA687',
  error: '#D97A6B',
  warning: '#D9AE5C',

  tabActive: '#E0A552',
  tabInactive: '#7A6F5B',

  overlay: 'rgba(0, 0, 0, 0.55)',
  shadow: 'rgba(0, 0, 0, 0.4)',
} as const;

export type ThemeMode = 'light' | 'dark';
