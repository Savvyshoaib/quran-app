import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { DailyReadingCard } from '../../components/home/DailyReadingCard';
import { Card } from '../../components/ui/Card';
import { Header } from '../../components/ui/Header';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';
import { usePrefsStore } from '../../store/prefsStore';
import { useProgressStore } from '../../store/progressStore';

const AYAH_GOAL_PRESETS = [5, 10, 20, 50];
const TIME_GOAL_PRESETS = [5, 10, 15, 30];

export default function DailyProgressScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const streakCount = useProgressStore((s) => s.streakCount);
  const ayahsReadToday = useProgressStore((s) => s.ayahsReadToday);
  const totalAyahsRead = useProgressStore((s) => s.totalAyahsRead);

  const dailyAyahGoal = usePrefsStore((s) => s.dailyAyahGoal);
  const setDailyAyahGoal = usePrefsStore((s) => s.setDailyAyahGoal);
  const dailyTimeGoalMinutes = usePrefsStore((s) => s.dailyTimeGoalMinutes);
  const setDailyTimeGoalMinutes = usePrefsStore((s) => s.setDailyTimeGoalMinutes);

  const dailyCardStyle = useEntranceAnimation({ delay: 0 });
  const totalCardStyle = useEntranceAnimation({ delay: 80 });
  const ayahGoalStyle = useEntranceAnimation({ delay: 160 });
  const timeGoalStyle = useEntranceAnimation({ delay: 240 });
  const captionStyle = useEntranceAnimation({ delay: 320 });

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="Daily Progress" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={dailyCardStyle}>
          <DailyReadingCard streakCount={streakCount} ayahsReadToday={ayahsReadToday} dailyAyahGoal={dailyAyahGoal} />
        </Animated.View>

        <Animated.View style={totalCardStyle}>
          <Card>
            <View style={styles.totalRow}>
              <View style={[styles.totalIconWrap, { backgroundColor: colors.cardMuted }]}>
                <Ionicons name="library-outline" size={18} color={colors.primary} />
              </View>
              <View>
                <Text style={[styles.totalValue, { color: colors.textPrimary }]}>{totalAyahsRead}</Text>
                <Text style={[styles.totalCaption, { color: colors.textSecondary }]}>Total Ayahs read</Text>
              </View>
            </View>
          </Card>
        </Animated.View>

        <Animated.View style={ayahGoalStyle}>
          <GoalSection
            label="Daily Ayah Goal"
            unit="ayahs"
            value={dailyAyahGoal}
            presets={AYAH_GOAL_PRESETS}
            step={1}
            min={1}
            onChange={setDailyAyahGoal}
          />
        </Animated.View>

        <Animated.View style={timeGoalStyle}>
          <GoalSection
            label="Daily Time Goal"
            unit="minutes"
            value={dailyTimeGoalMinutes}
            presets={TIME_GOAL_PRESETS}
            step={5}
            min={5}
            onChange={setDailyTimeGoalMinutes}
          />
        </Animated.View>

        <Animated.View style={captionStyle}>
          <Text style={[styles.caption, { color: colors.textSecondary }]}>
            Consistency matters more than length. A few Ayahs each day builds a lasting habit.
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function GoalSection({
  label,
  unit,
  value,
  presets,
  step,
  min,
  onChange,
}: {
  label: string;
  unit: string;
  value: number;
  presets: number[];
  step: number;
  min: number;
  onChange: (n: number) => void;
}) {
  const { colors } = useTheme();

  return (
    <Card>
      <Text style={[styles.sectionLabel, { color: colors.textPrimary }]}>{label}</Text>

      <View style={styles.stepperRow}>
        <Pressable
          onPress={() => onChange(Math.max(min, value - step))}
          style={[styles.stepperBtn, { backgroundColor: colors.cardMuted }]}
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label}`}
          hitSlop={8}
        >
          <Ionicons name="remove" size={18} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.stepperValue, { color: colors.textPrimary }]}>
          {value} <Text style={[styles.stepperUnit, { color: colors.textSecondary }]}>{unit}</Text>
        </Text>
        <Pressable
          onPress={() => onChange(value + step)}
          style={[styles.stepperBtn, { backgroundColor: colors.cardMuted }]}
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label}`}
          hitSlop={8}
        >
          <Ionicons name="add" size={18} color={colors.textPrimary} />
        </Pressable>
      </View>

      <View style={styles.chipRow}>
        {presets.map((preset) => {
          const active = value === preset;
          return (
            <Pressable
              key={preset}
              onPress={() => onChange(preset)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Set ${label} to ${preset} ${unit}`}
              style={[
                styles.chip,
                { backgroundColor: active ? colors.primary : colors.cardMuted },
              ]}
            >
              <Text style={[styles.chipLabel, { color: active ? colors.textOnDark : colors.textSecondary }]}>
                {preset}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  totalIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalValue: {
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.lg,
  },
  totalCaption: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
  },
  sectionLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.base,
    marginBottom: spacing.md,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  stepperBtn: {
    width: touchTarget.min,
    height: touchTarget.min,
    borderRadius: touchTarget.min / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.xl,
    minWidth: 96,
    textAlign: 'center',
  },
  stepperUnit: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
  },
  chip: {
    flex: 1,
    minHeight: 40,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.sm,
  },
  caption: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: fontSize.sm * 1.5,
    marginTop: spacing.xs,
  },
});
