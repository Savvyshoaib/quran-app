import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SearchResultRow } from '../../components/search/SearchResultRow';
import { SurahListItem } from '../../components/quran/SurahListItem';
import { Divider } from '../../components/ui/Divider';
import { EmptyState } from '../../components/ui/EmptyState';
import { Header } from '../../components/ui/Header';
import { SearchBar } from '../../components/ui/SearchBar';
import { SkeletonList } from '../../components/ui/Skeleton';
import { fontFamily, fontSize, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { quranService } from '../../services/quran/quranService';
import type { AyahSearchHit, SurahMeta } from '../../services/quran/types';

const DEBOUNCE_MS = 250;

type ResultItem =
  | { kind: 'surah'; key: string; surah: SurahMeta }
  | { kind: 'ayah'; key: string; ayah: AyahSearchHit };

export default function SearchScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [surahResults, setSurahResults] = useState<SurahMeta[]>([]);
  const [ayahResults, setAyahResults] = useState<AyahSearchHit[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let active = true;
    if (!debouncedQuery) {
      setSurahResults([]);
      setAyahResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    Promise.all([quranService.searchSurahs(debouncedQuery), quranService.searchAyahs(debouncedQuery)])
      .then(([surahs, ayahs]) => {
        if (!active) return;
        setSurahResults(surahs);
        setAyahResults(ayahs);
      })
      .finally(() => {
        if (active) setSearching(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  const sections = useMemo(() => {
    const out: { title: string; data: ResultItem[] }[] = [];
    if (surahResults.length > 0) {
      out.push({
        title: 'Surahs',
        data: surahResults.map((surah) => ({ kind: 'surah' as const, key: `surah-${surah.number}`, surah })),
      });
    }
    if (ayahResults.length > 0) {
      out.push({
        title: 'Ayahs',
        data: ayahResults.map((ayah) => ({
          kind: 'ayah' as const,
          key: `ayah-${ayah.surahNumber}-${ayah.ayahNumber}`,
          ayah,
        })),
      });
    }
    return out;
  }, [surahResults, ayahResults]);

  const hasQuery = debouncedQuery.length > 0;
  const hasResults = sections.length > 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <Header title="Search" showBack />

      <View style={styles.controls}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search Surahs or Ayahs" autoFocus />
      </View>

      {!hasQuery ? (
        <EmptyState
          icon="search-outline"
          title="Search the Quran"
          message="Find a Surah by name, or search ayah translations from the live Quran source."
        />
      ) : searching ? (
        <View style={styles.listContent}>
          <SkeletonList count={6} />
        </View>
      ) : !hasResults ? (
        <EmptyState icon="search-outline" title="No results found" message="Try a different Surah name or search term." />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
          ItemSeparatorComponent={Divider}
          renderSectionHeader={({ section }) => (
            <Text style={[styles.sectionHeader, { color: colors.textSecondary, backgroundColor: colors.background }]}>
              {section.title}
            </Text>
          )}
          renderItem={({ item }) =>
            item.kind === 'surah' ? (
              <SurahListItem surah={item.surah} onPress={() => router.push(`/quran/surah/${item.surah.number}`)} />
            ) : (
              <SearchResultRow
                title={`${item.ayah.surahName} · Ayah ${item.ayah.ayahNumber}`}
                snippet={item.ayah.translation || item.ayah.arabic}
                query={debouncedQuery}
                onPress={() => router.push(`/quran/surah/${item.ayah.surahNumber}?ayah=${item.ayah.ayahNumber}`)}
              />
            )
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
  sectionHeader: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
});
