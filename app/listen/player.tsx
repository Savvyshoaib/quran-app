import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PlaybackScrubber } from '../../components/audio/PlaybackScrubber';
import { PlayerControls } from '../../components/audio/PlayerControls';
import { EmptyState } from '../../components/ui/EmptyState';
import { GlowPulse } from '../../components/ui/GlowPulse';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { getReciter } from '../../services/audio/reciters';
import { useAudioStore } from '../../store/audioStore';
import { useBookmarkStore } from '../../store/bookmarkStore';
import { usePrefsStore } from '../../store/prefsStore';
import type { RepeatMode } from '../../store/prefsStore';

const REPEAT_ORDER: RepeatMode[] = ['off', 'ayah', 'surah'];

function formatTime(ms: number): string {
  const safeMs = Number.isFinite(ms) && ms > 0 ? ms : 0;
  const totalSeconds = Math.floor(safeMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function FullAudioPlayerScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const nowPlaying = useAudioStore((s) => s.nowPlaying);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const isLoading = useAudioStore((s) => s.isLoading);
  const isBuffering = useAudioStore((s) => s.isBuffering);
  const positionMillis = useAudioStore((s) => s.positionMillis);
  const durationMillis = useAudioStore((s) => s.durationMillis);
  const repeatMode = useAudioStore((s) => s.repeatMode);
  const togglePlayPause = useAudioStore((s) => s.togglePlayPause);
  const seekTo = useAudioStore((s) => s.seekTo);
  const setRepeatMode = useAudioStore((s) => s.setRepeatMode);
  const next = useAudioStore((s) => s.next);
  const previous = useAudioStore((s) => s.previous);

  const reciterId = usePrefsStore((s) => s.reciterId);
  const reciter = useMemo(() => getReciter(reciterId), [reciterId]);

  const bookmarks = useBookmarkStore((s) => s.bookmarks);
  const addBookmark = useBookmarkStore((s) => s.addBookmark);
  const removeBookmark = useBookmarkStore((s) => s.removeBookmark);

  const currentBookmark = useMemo(
    () =>
      nowPlaying
        ? bookmarks.find((b) => b.surahNumber === nowPlaying.surahNumber && b.ayahNumber === nowPlaying.ayahNumber)
        : undefined,
    [bookmarks, nowPlaying]
  );

  const handleToggleBookmark = () => {
    if (!nowPlaying) return;
    if (currentBookmark) {
      removeBookmark(currentBookmark.id);
    } else {
      addBookmark({
        surahNumber: nowPlaying.surahNumber,
        surahName: nowPlaying.surahName,
        ayahNumber: nowPlaying.ayahNumber,
        arabicPreview: '',
        translationPreview: `${nowPlaying.surahName} ${nowPlaying.ayahNumber}`,
      });
    }
  };

  const handleCycleRepeat = () => {
    const idx = REPEAT_ORDER.indexOf(repeatMode);
    setRepeatMode(REPEAT_ORDER[(idx + 1) % REPEAT_ORDER.length]);
  };

  const handleSeek = (fraction: number) => {
    if (durationMillis > 0) {
      void seekTo(fraction * durationMillis);
    }
  };

  if (!nowPlaying) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} hitSlop={8} accessibilityLabel="Close player" style={styles.iconButton}>
            <Ionicons name="chevron-down" size={26} color={colors.textPrimary} />
          </Pressable>
          <View style={styles.iconButton} />
        </View>
        <EmptyState
          icon="musical-notes-outline"
          title="Nothing is playing"
          message="Choose a Surah from Listen to start playback."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const progress = durationMillis > 0 ? positionMillis / durationMillis : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} hitSlop={8} accessibilityLabel="Minimize player" style={styles.iconButton}>
          <Ionicons name="chevron-down" size={26} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.topBarTitle, { color: colors.textSecondary }]}>Now Playing</Text>
        <Pressable
          onPress={handleToggleBookmark}
          hitSlop={8}
          accessibilityLabel={currentBookmark ? 'Remove bookmark for this ayah' : 'Bookmark this ayah'}
          style={styles.iconButton}
        >
          <Ionicons name={currentBookmark ? 'bookmark' : 'bookmark-outline'} size={22} color={colors.primary} />
        </Pressable>
      </View>

      <View style={styles.content}>
        <GlowPulse active={isPlaying} color={colors.primary} radius={radii.xxl} style={styles.artworkWrap}>
          <LinearGradient
            colors={[colors.heroGradientStart, colors.heroGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.artwork}
          >
            <Ionicons name="moon" size={88} color="rgba(255,255,255,0.35)" />
          </LinearGradient>
        </GlowPulse>

        <View style={styles.infoWrap}>
          <Text style={[styles.surahName, { color: colors.textPrimary }]} numberOfLines={1}>
            {nowPlaying.surahName}
          </Text>
          <Text style={[styles.ayahText, { color: colors.textSecondary }]}>
            Ayah {nowPlaying.ayahNumber} of {nowPlaying.totalAyahs}
          </Text>
          <Text style={[styles.reciterText, { color: colors.textSecondary }]}>{reciter.name}</Text>
        </View>

        <View style={styles.scrubberWrap}>
          <PlaybackScrubber
            progress={progress}
            onSeek={handleSeek}
            disabled={isLoading}
            accessibilityLabel={`Playback position, ${formatTime(positionMillis)} of ${formatTime(durationMillis)}`}
          />
          <View style={styles.timeRow}>
            <Text style={[styles.timeText, { color: colors.textSecondary }]}>{formatTime(positionMillis)}</Text>
            <Text style={[styles.timeText, { color: colors.textSecondary }]}>
              {isLoading || isBuffering ? 'Buffering…' : `-${formatTime(Math.max(0, durationMillis - positionMillis))}`}
            </Text>
          </View>
        </View>

        <View style={[styles.controlsWrap, { paddingBottom: insets.bottom + spacing.lg }]}>
          <PlayerControls
            isPlaying={isPlaying}
            repeatMode={repeatMode}
            onPlayPause={() => void togglePlayPause()}
            onPrevious={() => void previous(reciterId)}
            onNext={() => void next(reciterId)}
            onCycleRepeat={handleCycleRepeat}
            disablePrevious={nowPlaying.ayahNumber <= 1}
            disableNext={nowPlaying.ayahNumber >= nowPlaying.totalAyahs}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  iconButton: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.xs,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    justifyContent: 'space-between',
  },
  artworkWrap: {
    width: '100%',
  },
  artwork: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radii.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoWrap: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  surahName: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.display,
    textAlign: 'center',
  },
  ayahText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.base,
    marginTop: spacing.xxs,
  },
  reciterText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  scrubberWrap: {
    marginTop: spacing.xl,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  timeText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
  },
  controlsWrap: {
    marginTop: spacing.xl,
  },
});
