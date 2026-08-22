import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '../../components/ui/Header';
import { darkColors, fontFamily, fontSize, lightColors, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { useThemeStore, type ThemePreference } from '../../store/themeStore';

const OPTIONS: { value: ThemePreference; label: string; description: string }[] = [
  { value: 'light', label: 'Light', description: 'Warm cream background, always on' },
  { value: 'dark', label: 'Dark', description: 'Low-light warm dark background, always on' },
  { value: 'system', label: 'System', description: 'Matches your device appearance setting' },
];

function ThemeSwatch({ value }: { value: ThemePreference }) {
  // Preview swatches intentionally render the literal palette values (not
  // the active `useTheme()` tokens) since the whole point is to preview
  // what each option actually looks like, independent of the current theme.
  if (value === 'system') {
    return (
      <View style={styles.swatch}>
        <View style={[styles.swatchHalf, { backgroundColor: lightColors.background }]}>
          <View style={[styles.swatchDot, { backgroundColor: lightColors.primary }]} />
        </View>
        <View style={[styles.swatchHalf, { backgroundColor: darkColors.background }]}>
          <View style={[styles.swatchDot, { backgroundColor: darkColors.primary }]} />
        </View>
      </View>
    );
  }
  const palette = value === 'dark' ? darkColors : lightColors;
  return (
    <View style={[styles.swatch, { backgroundColor: palette.background }]}>
      <View style={[styles.swatchDot, { backgroundColor: palette.primary }]} />
      <View style={[styles.swatchBar, { backgroundColor: palette.cardMuted }]} />
    </View>
  );
}

function ThemeOptionCard({
  label,
  description,
  value,
  selected,
  onPress,
}: {
  label: string;
  description: string;
  value: ThemePreference;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label} theme`}
      style={({ pressed }) => [
        styles.optionCard,
        {
          backgroundColor: colors.card,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <ThemeSwatch value={value} />
      <View style={styles.optionTextWrap}>
        <Text style={[styles.optionLabel, { color: colors.textPrimary }]}>{label}</Text>
        <Text style={[styles.optionDescription, { color: colors.textSecondary }]}>{description}</Text>
      </View>
      {selected ? (
        <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
      ) : (
        <View style={styles.checkPlaceholder} />
      )}
    </Pressable>
  );
}

export default function ThemeSelectionScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const preference = useThemeStore((s) => s.preference);
  const setPreference = useThemeStore((s) => s.setPreference);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="Theme" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {OPTIONS.map((option) => (
          <ThemeOptionCard
            key={option.value}
            label={option.label}
            description={option.description}
            value={option.value}
            selected={preference === option.value}
            onPress={() => setPreference(option.value)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.xl,
    borderWidth: 2,
    padding: spacing.md,
    gap: spacing.md,
  },
  swatch: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchHalf: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  swatchBar: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    height: 6,
    borderRadius: 3,
  },
  optionTextWrap: {
    flex: 1,
  },
  optionLabel: {
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.md,
  },
  optionDescription: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  checkPlaceholder: {
    width: 24,
    height: 24,
  },
});
