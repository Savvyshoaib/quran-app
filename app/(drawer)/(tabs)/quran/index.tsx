import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { Header, SearchBar, SegmentedControl } from '../../../../components/ui';
import { Divider } from '../../../../components/ui/Divider';
import { EmptyState } from '../../../../components/ui/EmptyState';
import { ErrorState } from '../../../../components/ui/ErrorState';
import { SkeletonList } from '../../../../components/ui/Skeleton';
import { JuzListItem } from '../../../../components/quran/JuzListItem';
import { SurahListItem } from '../../../../components/quran/SurahListItem';
import { fontFamily, fontSize, spacing } from '../../../../constants';
import { useDrawerNavigation } from '../../../../hooks/useDrawerNavigation';
import { useEntranceAnimation } from '../../../../hooks/useEntranceAnimation';
import { useTheme } from '../../../../hooks/useTheme';
import { quranService } from '../../../../services/quran/quranService';
import type { JuzMeta, SurahMeta } from '../../../../services/quran/types';
import { useAudioStore } from '../../../../store/audioStore';
import { useBookmarkStore } from '../../../../store/bookmarkStore';

type Filter = 'surah' | 'juz' | 'bookmarked';

/** Staggers a list row's entrance; delay is capped so long lists finish quickly. */
function AnimatedListRow({ index, children }: { index: number; children: React.ReactNode }) {
  const style = useEntranceAnimation({ delay: Math.min(index * 30, 300) });
  return <Animated.View style={style}>{children}</Animated.View>;
}

export default function QuranBrowseScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const navigation = useDrawerNavigation();
  const insets = useSafeAreaInsets();

  const [filter, setFilter] = useState<Filter>('surah');
  const [query, setQuery] = useState('');
  const [surahs, setSurahs] = useState<SurahMeta[] | null>(null);
  const [juz, setJuz] = useState<JuzMeta[] | null>(null);
  const [error, setError] = useState(false);

  const bookmarks = useBookmarkStore((s) => s.bookmarks);
  const nowPlaying = useAudioStore((s) => s.nowPlaying);
  const isPlaying = useAudioStore((s) => s.isPlaying);

  const load = useCallback(async () => {
    setError(false);
    setSurahs(null);
    setJuz(null);
    try {
      const [surahList, juzList] = await Promise.all([quranService.getSurahIndex(), quranService.getJuzIndex()]);
      setSurahs(surahList);
      setJuz(juzList);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredSurahs = useMemo(() => {
    if (!surahs) return [];
    const q = query.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.nameTransliteration.toLowerCase().includes(q) ||
        s.nameTranslation.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [surahs, query]);

  const isLoading = surahs === null && juz === null && !error;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <Header title="Quran" onMenuPress={() => navigation.openDrawer()} onSearchPress={() => router.push('/search')} />

      <View style={styles.controls}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search Surah" />
        <View style={{ height: spacing.sm }} />
        <SegmentedControl
          segments={[
            { label: 'Surah', value: 'surah' },
            { label: 'Juz', value: 'juz' },
            { label: 'Bookmarked', value: 'bookmarked' },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </View>

      {isLoading ? (
        <View style={styles.listContent}>
          <SkeletonList count={8} />
        </View>
      ) : error ? (
        <ErrorState message="Unable to load Quran data." onRetry={load} />
      ) : filter === 'surah' ? (
        <FlatList
          data={filteredSurahs}
          keyExtractor={(item) => String(item.number)}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={Divider}
          renderItem={({ item, index }) => (
            <AnimatedListRow index={index}>
              <SurahListItem
                surah={item}
                isPlaying={isPlaying && nowPlaying?.surahNumber === item.number}
                onPress={() => router.push(`/quran/surah/${item.number}`)}
              />
            </AnimatedListRow>
          )}
          ListEmptyComponent={<EmptyState icon="search-outline" title="No Surahs found" message="Try a different search term." />}
        />
      ) : filter === 'juz' ? (
        <FlatList
          data={juz ?? []}
          keyExtractor={(item) => String(item.number)}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={Divider}
          renderItem={({ item, index }) => (
            <AnimatedListRow index={index}>
              <JuzListItem juz={item} onPress={() => router.push(`/quran/juz/${item.number}`)} />
            </AnimatedListRow>
          )}
        />
      ) : (
        <FlatList
          data={bookmarks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={Divider}
          renderItem={({ item, index }) => (
            <AnimatedListRow index={index}>
              <View style={styles.bookmarkRow}>
                <Text style={[styles.bookmarkTitle, { color: colors.textPrimary }]}>
                  {item.surahName} · {item.ayahNumber}
                </Text>
                <Text style={[styles.bookmarkPreview, { color: colors.textSecondary }]} numberOfLines={1}>
                  {item.translationPreview}
                </Text>
              </View>
            </AnimatedListRow>
          )}
          ListEmptyComponent={
            <EmptyState icon="bookmark-outline" title="No bookmarks yet" message="Your bookmarked Ayahs will appear here." />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  controls: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  bookmarkRow: {
    paddingVertical: spacing.sm,
  },
  bookmarkTitle: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.base,
  },
  bookmarkPreview: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
});
