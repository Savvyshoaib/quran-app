import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { OnboardingProgress } from '../../components/onboarding/OnboardingProgress';
import { Button } from '../../components/ui/Button';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';
import { usePrefsStore, type QuranViewMode } from '../../store/prefsStore';

const VIEW_MODES: { value: QuranViewMode; label: string; description: string }[] = [
  { value: 'arabic-only', label: 'Arabic Only', description: 'Just the Quran text' },
  { value: 'arabic-translation', label: 'Arabic + Translation', description: 'Read side by side' },
  { value: 'translation-only', label: 'Translation Only', description: 'English text only' },
];

type SizePreset = 'small' | 'medium' | 'large';
const SIZE_SEGMENTS: { label: string; value: SizePreset }[] = [
  { label: 'Small', value: 'small' },
  { label: 'Medium', value: 'medium' },
  { label: 'Large', value: 'large' },
];
const SIZE_TO_SCALE: Record<SizePreset, { arabic: number; translation: number }> = {
  small: { arabic: 1, translation: 0 },
  medium: { arabic: 2, translation: 1 },
  large: { arabic: 4, translation: 3 },
};

export default function ReadingPrefsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const viewMode = usePrefsStore((s) => s.viewMode);
  const setViewMode = usePrefsStore((s) => s.setViewMode);
  const setArabicScaleIndex = usePrefsStore((s) => s.setArabicScaleIndex);
  const setTranslationScaleIndex = usePrefsStore((s) => s.setTranslationScaleIndex);

  const [selectedMode, setSelectedMode] = useState<QuranViewMode>(viewMode);
  const [selectedSize, setSelectedSize] = useState<SizePreset>('medium');

  const textStyle = useEntranceAnimation({ delay: 0 });
  const sizeSectionStyle = useEntranceAnimation({ delay: 150 + VIEW_MODES.length * 50 });

  const handleSkip = () => router.push('/onboarding/finish');

  const handleContinue = () => {
    setViewMode(selectedMode);
    const scale = SIZE_TO_SCALE[selectedSize];
    setArabicScaleIndex(scale.arabic);
    setTranslationScaleIndex(scale.translation);
    router.push('/onboarding/daily-goal');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.topRow}>
        <OnboardingProgress step={5} total={7} />
        <Pressable onPress={handleSkip} hitSlop={8} accessibilityRole="button" accessibilityLabel="Skip onboarding">
          <Text style={[styles.skip, { color: colors.textSecondary }]}>Skip</Text>
        </Pressable>
      </View>

      <Animated.View style={[styles.content, textStyle]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Set your reading style</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Fine-tune anytime from Settings.
        </Text>

        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>View mode</Text>
        <View style={styles.list}>
          {VIEW_MODES.map((option, index) => {
            const active = option.value === selectedMode;
            return (
              <StaggeredItem key={option.value} index={index}>
                <Pressable
                  onPress={() => setSelectedMode(option.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={option.label}
                  style={[
                    styles.row,
                    { backgroundColor: colors.card, borderColor: active ? colors.primary : colors.border },
                  ]}
                >
                  <View style={styles.rowText}>
                    <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{option.label}</Text>
                    <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>{option.description}</Text>
                  </View>
                  {active ? (
                    <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                  ) : (
                    <View style={[styles.radioEmpty, { borderColor: colors.border }]} />
                  )}
                </Pressable>
              </StaggeredItem>
            );
          })}
        </View>

        <Animated.View style={sizeSectionStyle}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary, marginTop: spacing.xl }]}>
            Text size
          </Text>
          <SegmentedControl segments={SIZE_SEGMENTS} value={selectedSize} onChange={setSelectedSize} />
        </Animated.View>
      </Animated.View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button label="Continue" size="lg" onPress={handleContinue} style={styles.button} />
      </View>
    </View>
  );
}

function StaggeredItem({ index, children }: { index: number; children: React.ReactNode }) {
  const style = useEntranceAnimation({ delay: 150 + index * 50 });
  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    minHeight: touchTarget.min,
  },
  skip: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.base,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  title: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.xxl,
  },
  subtitle: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
    marginTop: spacing.xs,
  },
  sectionLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radii.lg,
    borderWidth: 1.5,
    paddingHorizontal: spacing.lg,
    minHeight: touchTarget.min + 12,
  },
  rowText: {
    flex: 1,
  },
  rowLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.md,
  },
  rowDesc: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  radioEmpty: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
  },
  footer: {
    paddingHorizontal: spacing.xl,
  },
  button: {
    width: '100%',
  },
});
