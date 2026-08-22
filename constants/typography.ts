/**
 * Typography tokens.
 * - Amiri: Quran Arabic text (strong Uthmani diacritic support).
 * - Poppins: bold tracked UI headings (matches screenshots' "QURAN" wordmarks).
 * - Inter: body / UI text.
 */
export const fontFamily = {
  arabicRegular: 'Amiri_400Regular',
  arabicBold: 'Amiri_700Bold',
  headingSemiBold: 'Poppins_600SemiBold',
  headingBold: 'Poppins_700Bold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
} as const;

// Base UI font scale (English/translation/UI text), independent of the
// user-adjustable Arabic/translation reading sizes in prefsStore.
export const fontSize = {
  xs: 12,
  sm: 13,
  base: 15,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  display: 32,
} as const;

export const lineHeight = {
  tight: 1.2,
  normal: 1.4,
  relaxed: 1.6,
  loose: 2.0,
} as const;

// Adjustable Arabic reading scale (spec §4/§18): step index -> px size.
export const arabicFontScale = [22, 26, 30, 34, 38, 44] as const;
// Adjustable translation reading scale.
export const translationFontScale = [14, 15, 16, 18, 20, 22] as const;

export const DEFAULT_ARABIC_SCALE_INDEX = 2;
export const DEFAULT_TRANSLATION_SCALE_INDEX = 1;
