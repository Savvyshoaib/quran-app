import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { MiniPlayer } from '../../../components/audio/MiniPlayer';
import { AyahActionSheet } from '../../../components/quran/AyahActionSheet';
import { AyahCard } from '../../../components/quran/AyahCard';
import { BismillahHeader, shouldShowBismillah } from '../../../components/quran/BismillahHeader';
import { AppBottomSheet } from '../../../components/ui/BottomSheet';
import { Divider } from '../../../components/ui/Divider';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ErrorState } from '../../../components/ui/ErrorState';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { SkeletonAyahList } from '../../../components/ui/Skeleton';
import { arabicFontScale, fontFamily, fontSize, spacing, translationFontScale } from '../../../constants';
import { useTheme } from '../../../hooks/useTheme';
import { quranService } from '../../../services/quran/quranService';
import { ayahShareText } from '../../../services/quran/translations';
import type { Ayah, Surah } from '../../../services/quran/types';
import { useAudioStore } from '../../../store/audioStore';
import { useBookmarkStore } from '../../../store/bookmarkStore';
import { usePrefsStore, type TranslationLanguage } from '../../../store/prefsStore';
import { useProgressStore } from '../../../store/progressStore';

export default function QuranReadingScreen() {
  const { id, ayah: ayahParam } = useLocalSearchParams<{ id: string; ayah?: string }>();
  const surahNumber = Number(id);
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [surah, setSurah] = useState<Surah | null>(() => quranService.peekSurah(surahNumber));
  const [availability, setAvailability] = useState<'loading' | 'available' | 'not-connected' | 'error'>(
    quranService.peekSurah(surahNumber) ? 'available' : 'loading'
  );
  const [activeAyah, setActiveAyah] = useState<Ayah | null>(null);

  const sheetRef = useRef<BottomSheetModal>(null);
  const listRef = useRef<FlatList<Ayah>>(null);

  const arabicScaleIndex = usePrefsStore((s) => s.arabicScaleIndex);
  const translationScaleIndex = usePrefsStore((s) => s.translationScaleIndex);
  const lineSpacing = usePrefsStore((s) => s.lineSpacing);
  const viewMode = usePrefsStore((s) => s.viewMode);
  const reciterId = usePrefsStore((s) => s.reciterId);
  const translationLanguage = usePrefsStore((s) => s.translationLanguage);
  const setTranslationLanguage = usePrefsStore((s) => s.setTranslationLanguage);

  const bookmarks = useBookmarkStore((s) => s.bookmarks);
  const addBookmark = useBookmarkStore((s) => s.addBookmark);
  const removeBookmark = useBookmarkStore((s) => s.removeBookmark);

  const markAyahRead = useProgressStore((s) => s.markAyahRead);

  const { nowPlaying, isPlaying, playAyah, togglePlayPause } = useAudioStore();

  const load = useCallback(async () => {
    const peeked = quranService.peekSurah(surahNumber);
    if (peeked) {
      setSurah(peeked);
      setAvailability('available');
      return;
    }

    const disk = await quranService.getCachedSurah(surahNumber);
    if (disk) {
      setSurah(disk);
      setAvailability('available');
      return;
    }

    setAvailability('loading');
    try {
      const result = await quranService.getSurah(surahNumber);
      setSurah(result.surah);
      setAvailability(result.availability === 'available' ? 'available' : 'not-connected');
    } catch {
      setAvailability('error');
    }
  }, [surahNumber]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!surah || !ayahParam) return;
    const index = surah.ayahs.findIndex((a) => a.ayahNumber === Number(ayahParam));
    if (index >= 0) {
      setTimeout(() => {
        listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.2 });
      }, 300);
    }
  }, [surah, ayahParam]);

  // Translation-sync: keep the currently-playing ayah in view as playback
  // advances, reusing the same scrollToIndex mechanism as the ayah-param
  // deep link above.
  useEffect(() => {
    if (!surah || !nowPlaying || nowPlaying.surahNumber !== surahNumber) return;
    const index = surah.ayahs.findIndex((a) => a.ayahNumber === nowPlaying.ayahNumber);
    if (index >= 0) {
      listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.3 });
    }
  }, [surah, surahNumber, nowPlaying]);

  const findBookmark = useCallback(
    (ayahNumber: number) => bookmarks.find((b) => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber),
    [bookmarks, surahNumber]
  );

  const openActionSheet = (ayah: Ayah) => {
    setActiveAyah(ayah);
    sheetRef.current?.present();
  };

  const handlePlay = (ayah: Ayah) => {
    if (nowPlaying?.surahNumber === surahNumber && nowPlaying.ayahNumber === ayah.ayahNumber) {
      void togglePlayPause();
    } else if (surah) {
      void playAyah(
        { surahNumber, surahName: surah.nameTransliteration, ayahNumber: ayah.ayahNumber, totalAyahs: surah.ayahCount },
        reciterId
      );
    }
  };

  const handleBookmark = (ayah: Ayah) => {
    if (!surah) return;
    const existing = findBookmark(ayah.ayahNumber);
    if (existing) {
      removeBookmark(existing.id);
    } else {
      addBookmark({
        surahNumber,
        surahName: surah.nameTransliteration,
        ayahNumber: ayah.ayahNumber,
        arabicPreview: ayah.arabic,
        translationPreview: ayahShareText(ayah, translationLanguage),
      });
    }
  };

  const handleShare = async (ayah: Ayah) => {
    if (!surah) return;
    await Share.share({
      message: `${ayahShareText(ayah, translationLanguage)}\n\n— Surah ${surah.nameTransliteration} ${surahNumber}:${ayah.ayahNumber}`,
    });
  };

  const handleCopy = async (ayah: Ayah) => {
    await Clipboard.setStringAsync(ayahShareText(ayah, translationLanguage));
  };

  const handleTafsir = (ayah: Ayah) => {
    router.push(`/tafsir/${surahNumber}/${ayah.ayahNumber}`);
  };

  const surahRef = useRef(surah);
  surahRef.current = surah;

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: { item: Ayah }[] }) => {
    const current = surahRef.current;
    if (!current || viewableItems.length === 0) return;
    const top = viewableItems[0].item;
    markAyahRead({
      surahNumber: current.number,
      surahName: current.nameTransliteration,
      ayahNumber: top.ayahNumber,
      totalAyahs: current.ayahCount,
    });
  }).current;

  const arabicFontSize = arabicFontScale[arabicScaleIndex] ?? arabicFontScale[2];
  const translationFontSize = translationFontScale[translationScaleIndex] ?? translationFontScale[1];

  const listHeader = useMemo(
    () => (surah && shouldShowBismillah(surahNumber) ? <BismillahHeader /> : null),
    [surah, surahNumber]
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} accessibilityLabel="Go back">
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            {surah?.nameTransliteration ?? 'Quran'}
          </Text>
          {surah ? (
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              {surah.nameTranslation} · {surah.ayahCount} Ayahs
            </Text>
          ) : null}
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => router.push('/listen/reciter-selection')}
            hitSlop={8}
            accessibilityLabel="Change reciter"
          >
            <Ionicons name="headset-outline" size={22} color={colors.textPrimary} />
          </Pressable>
          <Pressable onPress={() => router.push('/settings/reading')} hitSlop={8} accessibilityLabel="Reading settings">
            <Ionicons name="options-outline" size={22} color={colors.textPrimary} />
          </Pressable>
        </View>
      </View>

      {viewMode !== 'arabic-only' ? (
        <View style={styles.translationToggle}>
          <SegmentedControl<TranslationLanguage>
            segments={[
              { label: 'English', value: 'en-sahih' },
              { label: 'اردو', value: 'ur-jalandhry' },
              { label: 'Both', value: 'en-ur' },
            ]}
            value={translationLanguage}
            onChange={setTranslationLanguage}
          />
        </View>
      ) : null}

      {availability === 'loading' ? (
        <View style={styles.listContent}>
          <SkeletonAyahList count={6} />
        </View>
      ) : availability === 'error' ? (
        <ErrorState message="Unable to load this Surah." onRetry={load} />
      ) : availability === 'not-connected' || !surah ? (
        <EmptyState
          icon="cloud-offline-outline"
          title="Unable to load this Surah"
          message="Check your connection and try again. Live Quran text comes from Quran Foundation."
          actionLabel="Try again"
          onAction={load}
        />
      ) : (
        <FlatList
          ref={listRef}
          data={surah.ayahs}
          keyExtractor={(item) => `${item.surahNumber}-${item.ayahNumber}`}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={listHeader}
          ItemSeparatorComponent={Divider}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
          onScrollToIndexFailed={() => {}}
          renderItem={({ item }) => (
            <AyahCard
              ayah={item}
              arabicFontSize={arabicFontSize}
              translationFontSize={translationFontSize}
              lineSpacing={lineSpacing}
              viewMode={viewMode}
              translationLanguage={translationLanguage}
              isBookmarked={Boolean(findBookmark(item.ayahNumber))}
              isPlaying={nowPlaying?.surahNumber === surahNumber && nowPlaying.ayahNumber === item.ayahNumber && isPlaying}
              highlighted={nowPlaying?.surahNumber === surahNumber && nowPlaying.ayahNumber === item.ayahNumber}
              onPlay={() => handlePlay(item)}
              onBookmark={() => handleBookmark(item)}
              onShare={() => handleShare(item)}
              onTafsir={() => handleTafsir(item)}
              onMore={() => openActionSheet(item)}
            />
          )}
        />
      )}

      <MiniPlayer />

      <AppBottomSheet ref={sheetRef} snapPoints={['55%']}>
        {activeAyah ? (
          <AyahActionSheet
            ayah={activeAyah}
            isPlaying={nowPlaying?.surahNumber === surahNumber && nowPlaying.ayahNumber === activeAyah.ayahNumber && isPlaying}
            isBookmarked={Boolean(findBookmark(activeAyah.ayahNumber))}
            isFavorited={findBookmark(activeAyah.ayahNumber)?.collectionId === 'favorites'}
            onPlay={() => handlePlay(activeAyah)}
            onBookmark={() => handleBookmark(activeAyah)}
            onFavorite={() => handleBookmark(activeAyah)}
            onCopy={() => handleCopy(activeAyah)}
            onShare={() => handleShare(activeAyah)}
            onViewTranslation={() => sheetRef.current?.dismiss()}
            onViewTafsir={() => {
              sheetRef.current?.dismiss();
              router.push(`/tafsir/${surahNumber}/${activeAyah.ayahNumber}`);
            }}
            onAddNote={() => sheetRef.current?.dismiss()}
          />
        ) : null}
      </AppBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerTitle: {
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.md,
  },
  headerSubtitle: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  translationToggle: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
});
