import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { Header } from '../../components/ui/Header';
import { Divider } from '../../components/ui/Divider';
import { EmptyState } from '../../components/ui/EmptyState';
import { AnimatedPressable } from '../../components/ui/AnimatedPressable';
import { fontFamily, fontSize, spacing, touchTarget } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';
import { useProgressStore, type HistoryEntry } from '../../store/progressStore';

/** Staggers a list row's entrance; delay is capped so long lists finish quickly. */
function AnimatedRow({ index, children }: { index: number; children: React.ReactNode }) {
  const style = useEntranceAnimation({ delay: Math.min(index * 40, 320) });
  return <Animated.View style={style}>{children}</Animated.View>;
}

function formatRelativeTime(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 5) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  const diffWeek = Math.floor(diffDay / 7);
  if (diffWeek < 5) return `${diffWeek}w ago`;
  const diffMonth = Math.floor(diffDay / 30);
  if (diffMonth < 12) return `${diffMonth}mo ago`;
  const diffYear = Math.floor(diffDay / 365);
  return `${diffYear}y ago`;
}

export default function ReadingHistoryScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const history = useProgressStore((s) => s.history);
  const clearHistory = useProgressStore((s) => s.clearHistory);

  const handleClear = () => {
    if (history.length === 0) return;
    Alert.alert('Clear reading history?', 'This will remove all entries from your reading history.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => clearHistory() },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header
        title="Reading History"
        showBack
        rightElement={
          <Pressable
            onPress={handleClear}
            disabled={history.length === 0}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Clear reading history"
            hitSlop={8}
          >
            <Ionicons
              name="trash-outline"
              size={20}
              color={history.length === 0 ? colors.textTertiary : colors.error}
            />
          </Pressable>
        }
      />

      <FlatList
        data={history}
        keyExtractor={(item, index) => `${item.surahNumber}-${item.ayahNumber}-${item.timestamp}-${index}`}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={Divider}
        renderItem={({ item, index }) => (
          <AnimatedRow index={index}>
            <HistoryRow
              entry={item}
              onPress={() => router.push(`/quran/surah/${item.surahNumber}?ayah=${item.ayahNumber}`)}
            />
          </AnimatedRow>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="time-outline"
            title="No reading history yet"
            message="Your recently read Ayahs will appear here."
          />
        }
      />
    </View>
  );
}

function HistoryRow({ entry, onPress }: { entry: HistoryEntry; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <AnimatedPressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${entry.surahName} ayah ${entry.ayahNumber}, read ${formatRelativeTime(entry.timestamp)}`}
      style={styles.row}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.cardMuted }]}>
        <Ionicons name="book-outline" size={16} color={colors.primary} />
      </View>
      <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
        {entry.surahName} · Ayah {entry.ayahNumber}
      </Text>
      <Text style={[styles.time, { color: colors.textSecondary }]}>{formatRelativeTime(entry.timestamp)}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  iconButton: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: touchTarget.min,
    paddingVertical: spacing.xs,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.base,
  },
  time: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
  },
});
