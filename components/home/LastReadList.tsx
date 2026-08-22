import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import type { HistoryEntry } from '../../store/progressStore';
import { EmptyState } from '../ui/EmptyState';

interface LastReadListProps {
  entries: HistoryEntry[];
  onPress: (entry: HistoryEntry) => void;
}

export function LastReadList({ entries, onPress }: LastReadListProps) {
  const { colors } = useTheme();

  if (entries.length === 0) {
    return <EmptyState icon="time-outline" title="No reading history yet" message="Your recently read Ayahs will appear here." />;
  }

  return (
    <View style={styles.list}>
      {entries.slice(0, 4).map((entry) => (
        <Pressable
          key={`${entry.surahNumber}-${entry.ayahNumber}-${entry.timestamp}`}
          onPress={() => onPress(entry)}
          style={styles.row}
          accessibilityRole="button"
          accessibilityLabel={`${entry.surahName}, ayah ${entry.ayahNumber}`}
        >
          <View style={[styles.iconWrap, { backgroundColor: colors.cardMuted }]}>
            <Ionicons name="bookmark-outline" size={16} color={colors.primary} />
          </View>
          <View style={styles.textWrap}>
            <Text style={[styles.name, { color: colors.textPrimary }]}>{entry.surahName}</Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>Ayah {entry.ayahNumber}</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  name: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
  },
  meta: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
  },
});
