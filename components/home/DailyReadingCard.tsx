import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

interface DailyReadingCardProps {
  streakCount: number;
  ayahsReadToday: number;
  dailyAyahGoal: number;
}

export function DailyReadingCard({ streakCount, ayahsReadToday, dailyAyahGoal }: DailyReadingCardProps) {
  const { colors } = useTheme();
  const progress = dailyAyahGoal > 0 ? ayahsReadToday / dailyAyahGoal : 0;

  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.stat}>
          <View style={[styles.iconWrap, { backgroundColor: colors.cardMuted }]}>
            <Ionicons name="flame" size={18} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.value, { color: colors.textPrimary }]}>{streakCount}</Text>
            <Text style={[styles.caption, { color: colors.textSecondary }]}>Day streak</Text>
          </View>
        </View>

        <View style={styles.stat}>
          <View style={[styles.iconWrap, { backgroundColor: colors.cardMuted }]}>
            <Ionicons name="book" size={18} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.value, { color: colors.textPrimary }]}>{ayahsReadToday}</Text>
            <Text style={[styles.caption, { color: colors.textSecondary }]}>Ayahs today</Text>
          </View>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressLabelRow}>
          <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>Daily goal</Text>
          <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
            {Math.min(ayahsReadToday, dailyAyahGoal)}/{dailyAyahGoal}
          </Text>
        </View>
        <ProgressBar progress={progress} accessibilityLabel="Daily reading goal progress" />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.xl,
    marginBottom: spacing.lg,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.lg,
  },
  caption: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
  },
  progressSection: {
    gap: spacing.xxs,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
  },
});
