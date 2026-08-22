import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { OnboardingProgress } from '../../components/onboarding/OnboardingProgress';
import { Button } from '../../components/ui/Button';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';
import { usePrefsStore, type TranslationLanguage } from '../../store/prefsStore';

const OPTIONS: { id: TranslationLanguage; label: string; description: string }[] = [
  { id: 'en-sahih', label: 'Sahih International', description: 'English' },
  { id: 'ur-jalandhry', label: 'Fateh Muhammad Jalandhry', description: 'Urdu' },
  { id: 'en-ur', label: 'English + Urdu', description: 'Both translations' },
];

export default function TranslationScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const translationLanguage = usePrefsStore((s) => s.translationLanguage);
  const setTranslationLanguage = usePrefsStore((s) => s.setTranslationLanguage);

  const textStyle = useEntranceAnimation({ delay: 0 });

  const handleSkip = () => router.push('/onboarding/finish');

  const handleContinue = () => {
    router.push('/onboarding/reciter');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.topRow}>
        <OnboardingProgress step={3} total={7} />
        <Pressable onPress={handleSkip} hitSlop={8} accessibilityRole="button" accessibilityLabel="Skip onboarding">
          <Text style={[styles.skip, { color: colors.textSecondary }]}>Skip</Text>
        </Pressable>
      </View>

      <Animated.View style={[styles.content, textStyle]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Choose a translation</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          You can change this anytime from Settings or the Surah reader.
        </Text>

        <View style={styles.list}>
          {OPTIONS.map((option, index) => {
            const selected = translationLanguage === option.id;
            return (
              <StaggeredItem key={option.id} index={index}>
                <Pressable
                  onPress={() => setTranslationLanguage(option.id)}
                  style={[
                    styles.row,
                    {
                      backgroundColor: colors.card,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={option.label}
                >
                  <View style={styles.rowText}>
                    <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{option.label}</Text>
                    <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>{option.description}</Text>
                  </View>
                  {selected ? <Ionicons name="checkmark-circle" size={22} color={colors.primary} /> : null}
                </Pressable>
              </StaggeredItem>
            );
          })}
        </View>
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
  list: {
    marginTop: spacing.xl,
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
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
  },
  badgeText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.xs,
  },
  footer: {
    paddingHorizontal: spacing.xl,
  },
  button: {
    width: '100%',
  },
});
