import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { useAudioStore } from '../../store/audioStore';
import { usePrefsStore } from '../../store/prefsStore';
import { GlowPulse } from '../ui/GlowPulse';
import { ProgressBar } from '../ui/ProgressBar';

export function MiniPlayer() {
  const { colors } = useTheme();
  const router = useRouter();
  const { nowPlaying, isPlaying, positionMillis, durationMillis, togglePlayPause, next, stop } = useAudioStore();
  const reciterId = usePrefsStore((s) => s.reciterId);

  if (!nowPlaying) return null;

  const progress = durationMillis > 0 ? positionMillis / durationMillis : 0;

  return (
    <Pressable
      onPress={() => router.push('/listen/player')}
      style={[styles.container, { backgroundColor: colors.surface, borderColor: isPlaying ? colors.primaryMuted : colors.border }]}
      accessibilityRole="button"
      accessibilityLabel={`Now playing Surah ${nowPlaying.surahName}, ayah ${nowPlaying.ayahNumber}`}
    >
      <View style={styles.info}>
        <Text style={[styles.surah, { color: colors.textPrimary }]} numberOfLines={1}>
          {nowPlaying.surahName}
        </Text>
        <Text style={[styles.ayah, { color: colors.textSecondary }]}>Ayah {nowPlaying.ayahNumber}</Text>
        <ProgressBar progress={progress} height={3} />
      </View>

      <GlowPulse active={isPlaying} color={colors.primary} radius={17} haloInset={8}>
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            void togglePlayPause();
          }}
          hitSlop={8}
          style={[styles.playButton, { backgroundColor: colors.primary }]}
          accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
        >
          <Ionicons name={isPlaying ? 'pause' : 'play'} size={18} color={colors.textOnDark} />
        </Pressable>
      </GlowPulse>

      <Pressable
        onPress={(e) => {
          e.stopPropagation();
          void next(reciterId);
        }}
        hitSlop={8}
        style={styles.iconButton}
        accessibilityLabel="Next ayah"
      >
        <Ionicons name="play-skip-forward" size={18} color={colors.textSecondary} />
      </Pressable>

      <Pressable
        onPress={(e) => {
          e.stopPropagation();
          void stop();
        }}
        hitSlop={8}
        style={styles.iconButton}
        accessibilityLabel="Close player"
      >
        <Ionicons name="close" size={18} color={colors.textTertiary} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    gap: spacing.sm,
    marginHorizontal: spacing.md,
    marginBottom: spacing.xs,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  surah: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.sm,
  },
  ayah: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
  },
  playButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    padding: 4,
  },
});
