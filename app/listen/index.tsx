import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MiniPlayer } from '../../components/audio/MiniPlayer';
import { SurahListItem } from '../../components/quran/SurahListItem';
import { Divider } from '../../components/ui/Divider';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Header } from '../../components/ui/Header';
import { SearchBar } from '../../components/ui/SearchBar';
import { SkeletonList } from '../../components/ui/Skeleton';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { getReciter } from '../../services/audio/reciters';
import { quranService } from '../../services/quran/quranService';
import type { SurahMeta } from '../../services/quran/types';
import { useAudioStore } from '../../store/audioStore';
import { usePrefsStore } from '../../store/prefsStore';

export default function ListenHomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [query, setQuery] = useState('');
  const [surahs, setSurahs] = useState<SurahMeta[] | null>(null);
  const [error, setError] = useState(false);

  const reciterId = usePrefsStore((s) => s.reciterId);
  const playAyah = useAudioStore((s) => s.playAyah);
  const nowPlaying = useAudioStore((s) => s.nowPlaying);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const reciter = useMemo(() => getReciter(reciterId), [reciterId]);

  const load = useCallback(async () => {
    setError(false);
    setSurahs(null);
    try {
      setSurahs(await quranService.getSurahIndex());
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    void load();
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
  }, [query, surahs]);

  const handlePlaySurah = (surah: SurahMeta) => {
    void playAyah(
      { surahNumber: surah.number, surahName: surah.nameTransliteration, ayahNumber: 1, totalAyahs: surah.ayahCount },
      reciterId
    );
    router.push('/listen/player');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <Header title="Listen" showBack />

      <View style={styles.controls}>
        <Pressable
          onPress={() => router.push('/listen/reciter-selection')}
          style={({ pressed }) => [styles.reciterCard, { backgroundColor: colors.card, opacity: pressed ? 0.8 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel={`Change reciter, currently ${reciter.name}`}
        >
          <View style={[styles.reciterIcon, { backgroundColor: colors.cardMuted }]}>
            <Ionicons name="mic-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.reciterTextWrap}>
            <Text style={[styles.reciterLabel, { color: colors.textSecondary }]}>Reciter</Text>
            <Text style={[styles.reciterName, { color: colors.textPrimary }]} numberOfLines={1}>
              {reciter.name}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </Pressable>

        <View style={{ height: spacing.sm }} />
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search Surah to listen" />
      </View>

      {surahs === null && !error ? (
        <View style={styles.listContent}>
          <SkeletonList count={8} />
        </View>
      ) : error ? (
        <ErrorState message="Unable to load Surahs." onRetry={load} />
      ) : (
        <FlatList
          data={filteredSurahs}
          keyExtractor={(item) => String(item.number)}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={Divider}
          renderItem={({ item }) => (
            <SurahListItem
              surah={item}
              isPlaying={isPlaying && nowPlaying?.surahNumber === item.number}
              onPress={() => handlePlaySurah(item)}
            />
          )}
          ListEmptyComponent={
            <EmptyState icon="search-outline" title="No Surahs found" message="Try a different search term." />
          }
        />
      )}

      <MiniPlayer />
    </View>
  );
}

const styles = StyleSheet.create({
  controls: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  reciterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.lg,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  reciterIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reciterTextWrap: {
    flex: 1,
  },
  reciterLabel: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
  },
  reciterName: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.base,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
});
