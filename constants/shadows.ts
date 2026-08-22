import { Platform } from 'react-native';

// Soft, low-elevation shadow tokens — the reference design uses very subtle
// card elevation, never harsh drop shadows.
function shadow(elevation: number, opacity: number) {
  return Platform.select({
    ios: {
      shadowColor: '#2B2013',
      shadowOffset: { width: 0, height: elevation / 2 },
      shadowOpacity: opacity,
      shadowRadius: elevation,
    },
    android: {
      elevation,
    },
    default: {},
  });
}

export const shadows = {
  none: {},
  card: shadow(6, 0.08),
  raised: shadow(12, 0.12),
  floating: shadow(20, 0.16),
} as const;
