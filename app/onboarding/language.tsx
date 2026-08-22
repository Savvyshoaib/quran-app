import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { OnboardingProgress } from '../../components/onboarding/OnboardingProgress';
import { Button } from '../../components/ui/Button';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';
import { usePrefsStore, type AppLanguage } from '../../store/prefsStore';

const OPTIONS: { value: AppLanguage; label: string; native: string }[] = [
  { value: 'en', label: 'English', native: 'English' },
  { value: 'ur', label: 'Urdu', native: 'اردو' },
  { value: 'ar', label: 'Arabic', native: 'العربية' },
];

export default function LanguageScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const appLanguage = usePrefsStore((s) => s.appLanguage);
  const setAppLanguage = usePrefsStore((s) => s.setAppLanguage);
  const [selected, setSelected] = useState<AppLanguage>(appLanguage);

  const textStyle = useEntranceAnimation({ delay: 0 });

  const handleSkip = () => router.push('/onboarding/finish');

  const handleContinue = () => {
    setAppLanguage(selected);
    router.push('/onboarding/translation');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.topRow}>
        <OnboardingProgress step={2} total={7} />
        <Pressable onPress={handleSkip} hitSlop={8} accessibilityRole="button" accessibilityLabel="Skip onboarding">
          <Text style={[styles.skip, { color: colors.textSecondary }]}>Skip</Text>
        </Pressable>
      </View>

      <Animated.View style={[styles.content, textStyle]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Choose your language</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          You can change this later in Settings.
        </Text>

        <View style={styles.list}>
          {OPTIONS.map((option, index) => {
            const active = option.value === selected;
            return (
              <StaggeredItem key={option.value} index={index}>
                <Pressable
                  onPress={() => setSelected(option.value)}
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
                    <Text style={[styles.rowNative, { color: colors.textSecondary }]}>{option.native}</Text>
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
  rowNative: {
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
