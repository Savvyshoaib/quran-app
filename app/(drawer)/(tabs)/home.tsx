import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { MiniPlayer } from '../../../components/audio/MiniPlayer';
import {
  ContinueReadingCard,
  DailyReadingCard,
  FeaturedAyahCard,
  LastReadList,
} from '../../../components/home';
import { AnimatedPressable } from '../../../components/ui/AnimatedPressable';
import { SkeletonFeaturedAyah } from '../../../components/ui/Skeleton';
import { fontFamily, fontSize, radii, spacing } from '../../../constants';
import { useDrawerNavigation } from '../../../hooks/useDrawerNavigation';
import { useEntranceAnimation } from '../../../hooks/useEntranceAnimation';
import { useHaptics } from '../../../hooks/useHaptics';
import { useTheme } from '../../../hooks/useTheme';
import { quranService } from '../../../services/quran/quranService';
import type { Ayah } from '../../../services/quran/types';
import { syncService } from '../../../services/sync/syncService';
import { useAudioStore } from '../../../store/audioStore';
import { useAuthStore } from '../../../store/authStore';
import { useBookmarkStore } from '../../../store/bookmarkStore';
import { usePrefsStore } from '../../../store/prefsStore';
import { useProgressStore } from '../../../store/progressStore';

const FEATURED_SURAH = 2;
const FEATURED_AYAH = 255;

interface QuickAction {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}

/** Local Quick Actions row using `AnimatedPressable` for a tactile press feel. */
function AnimatedQuickActions({ actions }: { actions: QuickAction[] }) {
  const { colors } = useTheme();
  return (
    <View style={styles.quickActionsRow}>
      {actions.map((action) => (
        <AnimatedPressable
          key={action.key}
          onPress={action.onPress}
          style={styles.quickActionItem}
          accessibilityRole="button"
          accessibilityLabel={action.label}
        >
          <View style={[styles.quickActionIconWrap, { backgroundColor: colors.card }]}>
            <Ionicons name={action.icon} size={22} color={colors.primary} />
          </View>
          <Text style={[styles.quickActionLabel, { color: colors.textPrimary }]}>{action.label}</Text>
        </AnimatedPressable>
      ))}
    </View>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const navigation = useDrawerNavigation();
  const insets = useSafeAreaInsets();
  const { light } = useHaptics();

  const lastRead = useProgressStore((s) => s.lastRead);
  const history = useProgressStore((s) => s.history);
  const streakCount = useProgressStore((s) => s.streakCount);
  const ayahsReadToday = useProgressStore((s) => s.ayahsReadToday);
  const rollDailyIfNeeded = useProgressStore((s) => s.rollDailyIfNeeded);
  const mergeRemote = useProgressStore((s) => s.mergeRemote);
  const mergeRemoteHistory = useProgressStore((s) => s.mergeRemoteHistory);
  const mergeRemoteBookmarks = useBookmarkStore((s) => s.mergeRemote);
  const user = useAuthStore((s) => s.user);
  const dailyAyahGoal = usePrefsStore((s) => s.dailyAyahGoal);
  const reciterId = usePrefsStore((s) => s.reciterId);

  const isBookmarked = useBookmarkStore((s) => s.isBookmarked(FEATURED_SURAH, FEATURED_AYAH));
  const addBookmark = useBookmarkStore((s) => s.addBookmark);
  const removeBookmark = useBookmarkStore((s) => s.removeBookmark);
  const bookmarks = useBookmarkStore((s) => s.bookmarks);

  const playAyah = useAudioStore((s) => s.playAyah);

  const [dateLabel, setDateLabel] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [featuredAyah, setFeaturedAyah] = useState<Ayah | null>(null);
  const [featuredSurahName, setFeaturedSurahName] = useState('Al-Baqarah');
  const [featuredAyahCount, setFeaturedAyahCount] = useState(286);

  const continueReadingStyle = useEntranceAnimation({ delay: 0 });
  const quickActionsStyle = useEntranceAnimation({ delay: 80 });
  const dailyReadingStyle = useEntranceAnimation({ delay: 160 });
  const lastReadStyle = useEntranceAnimation({ delay: 240 });
  const featuredAyahStyle = useEntranceAnimation({ delay: 320 });

  const loadFeatured = useCallback(async () => {
    const result = await quranService.getVerse(FEATURED_SURAH, FEATURED_AYAH);
    if (result.ayah) {
      setFeaturedAyah(result.ayah);
      setFeaturedSurahName(result.surahName);
    }
    const index = await quranService.getSurahIndex();
    const meta = index.find((s) => s.number === FEATURED_SURAH);
    if (meta) setFeaturedAyahCount(meta.ayahCount);

    const currentLastRead = useProgressStore.getState().lastRead;
    if (currentLastRead && currentLastRead.totalAyahs === 0) {
      const lastMeta = index.find((s) => s.number === currentLastRead.surahNumber);
      if (lastMeta) {
        useProgressStore.setState({
          lastRead: { ...currentLastRead, totalAyahs: lastMeta.ayahCount },
        });
      }
    }
  }, []);

  const refreshDashboard = useCallback(async () => {
    rollDailyIfNeeded();
    if (user?.id) {
      const remote = await syncService.pullAndMergeOnLogin(user.id);
      if (remote) {
        mergeRemote(remote.remoteProgress);
        mergeRemoteHistory(remote.remoteHistory);
        mergeRemoteBookmarks(remote.remoteCollections, remote.remoteBookmarks);
      }
    }
    await loadFeatured();
  }, [loadFeatured, mergeRemote, mergeRemoteBookmarks, mergeRemoteHistory, rollDailyIfNeeded, user?.id]);

  useEffect(() => {
    setDateLabel(
      new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
    );
    void refreshDashboard();
  }, [refreshDashboard]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void refreshDashboard().finally(() => setRefreshing(false));
  }, [refreshDashboard]);

  const handleFeaturedBookmark = () => {
    if (!featuredAyah) return;
    light();
    if (isBookmarked) {
      const existing = bookmarks.find((b) => b.surahNumber === FEATURED_SURAH && b.ayahNumber === FEATURED_AYAH);
      if (existing) removeBookmark(existing.id);
    } else {
      addBookmark({
        surahNumber: FEATURED_SURAH,
        surahName: featuredSurahName,
        ayahNumber: featuredAyah.ayahNumber,
        arabicPreview: featuredAyah.arabic,
        translationPreview: featuredAyah.translation,
      });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open menu"
            onPress={() => navigation.openDrawer()}
            style={[styles.menuButton, { backgroundColor: colors.card }]}
            hitSlop={8}
          >
            <Ionicons name="menu" size={20} color={colors.textPrimary} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greeting, { color: colors.textPrimary }]}>{getGreeting()}</Text>
            <Text style={[styles.date, { color: colors.textSecondary }]}>{dateLabel}</Text>
          </View>
        </View>

        <Animated.View style={continueReadingStyle}>
          <ContinueReadingCard
            lastRead={lastRead}
            onPress={() => router.push(`/quran/surah/${lastRead?.surahNumber ?? 1}`)}
          />
        </Animated.View>

        <Animated.View style={[styles.section, quickActionsStyle]}>
          <AnimatedQuickActions
            actions={[
              { key: 'read', icon: 'book-outline', label: 'Read Quran', onPress: () => router.push('/(drawer)/(tabs)/quran') },
              { key: 'listen', icon: 'headset-outline', label: 'Listen', onPress: () => router.push('/listen') },
              { key: 'bookmarks', icon: 'bookmark-outline', label: 'Bookmarks', onPress: () => router.push('/bookmarks') },
              { key: 'search', icon: 'search-outline', label: 'Search', onPress: () => router.push('/search') },
            ]}
          />
        </Animated.View>

        <Animated.View style={[styles.section, dailyReadingStyle]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Daily Reading</Text>
          <DailyReadingCard streakCount={streakCount} ayahsReadToday={ayahsReadToday} dailyAyahGoal={dailyAyahGoal} />
        </Animated.View>

        <Animated.View style={[styles.section, lastReadStyle]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Last Read</Text>
          <LastReadList
            entries={history}
            onPress={(entry) => router.push(`/quran/surah/${entry.surahNumber}?ayah=${entry.ayahNumber}`)}
          />
        </Animated.View>

        <Animated.View style={[styles.section, featuredAyahStyle]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Featured Ayah</Text>
          {featuredAyah ? (
            <FeaturedAyahCard
              ayah={featuredAyah}
              surahName={featuredSurahName}
              isBookmarked={isBookmarked}
              onBookmark={handleFeaturedBookmark}
              onPlay={() =>
                playAyah(
                  {
                    surahNumber: FEATURED_SURAH,
                    surahName: featuredSurahName,
                    ayahNumber: featuredAyah.ayahNumber,
                    totalAyahs: featuredAyahCount,
                  },
                  reciterId
                )
              }
            />
          ) : (
            <SkeletonFeaturedAyah />
          )}
        </Animated.View>
      </ScrollView>
      <MiniPlayer />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.xl,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: {
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.lg,
  },
  date: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.base,
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionItem: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.xxs,
  },
  quickActionIconWrap: {
    width: 56,
    height: 56,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.xs,
  },
});
