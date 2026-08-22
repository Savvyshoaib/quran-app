import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { OnboardingProgress } from '../../components/onboarding/OnboardingProgress';
import { Button } from '../../components/ui/Button';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';
import { usePrefsStore } from '../../store/prefsStore';

const PRESETS = [5, 10, 20, 50];

export default function DailyGoalScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dailyAyahGoal = usePrefsStore((s) => s.dailyAyahGoal);
  const setDailyAyahGoal = usePrefsStore((s) => s.setDailyAyahGoal);
  const [selected, setSelected] = useState<number>(PRESETS.includes(dailyAyahGoal) ? dailyAyahGoal : 10);

  const textStyle = useEntranceAnimation({ delay: 0 });

  const handleSkip = () => router.push('/onboarding/finish');

  const handleContinue = () => {
    setDailyAyahGoal(selected);
    router.push('/onboarding/finish');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.topRow}>
        <OnboardingProgress step={6} total={7} />
        <Pressable onPress={handleSkip} hitSlop={8} accessibilityRole="button" accessibilityLabel="Skip onboarding">
          <Text style={[styles.skip, { color: colors.textSecondary }]}>Skip</Text>
        </Pressable>
      </View>

      <Animated.View style={[styles.content, textStyle]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Set a daily goal</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          A gentle target to help build a consistent habit. No pressure — you can change it anytime.
        </Text>

        <View style={styles.chipRow}>
          {PRESETS.map((preset, index) => {
            const active = preset === selected;
            return (
              <StaggeredItem key={preset} index={index} style={styles.chipWrap}>
                <Pressable
                  onPress={() => setSelected(preset)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${preset} Ayahs per day`}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipValue, { color: active ? colors.textOnDark : colors.textPrimary }]}>
                    {preset}
                  </Text>
                  <Text style={[styles.chipLabel, { color: active ? colors.textOnDark : colors.textSecondary }]}>
                    Ayahs / day
                  </Text>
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

function StaggeredItem({
  index,
  children,
  style,
}: {
  index: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const animStyle = useEntranceAnimation({ delay: 150 + index * 50 });
  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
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
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  chipWrap: {
    width: '47%',
  },
  chip: {
    borderRadius: radii.lg,
    borderWidth: 1.5,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: touchTarget.min + 20,
  },
  chipValue: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.xxl,
  },
  chipLabel: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.xs,
    marginTop: spacing.xxs,
  },
  footer: {
    paddingHorizontal: spacing.xl,
  },
  button: {
    width: '100%',
  },
});
