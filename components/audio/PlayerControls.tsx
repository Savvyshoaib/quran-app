import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import type { RepeatMode } from '../../store/prefsStore';

interface PlayerControlsProps {
  isPlaying: boolean;
  repeatMode: RepeatMode;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onCycleRepeat: () => void;
  disablePrevious?: boolean;
  disableNext?: boolean;
}

const REPEAT_ICON: Record<RepeatMode, keyof typeof Ionicons.glyphMap> = {
  off: 'repeat-outline',
  ayah: 'repeat-outline',
  surah: 'repeat',
};

export function PlayerControls({
  isPlaying,
  repeatMode,
  onPlayPause,
  onPrevious,
  onNext,
  onCycleRepeat,
  disablePrevious,
  disableNext,
}: PlayerControlsProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <Pressable
        onPress={onCycleRepeat}
        hitSlop={10}
        accessibilityLabel={`Repeat mode: ${repeatMode}`}
        style={styles.secondaryButton}
      >
        <Ionicons name={REPEAT_ICON[repeatMode]} size={22} color={repeatMode !== 'off' ? colors.primary : colors.textSecondary} />
      </Pressable>

      <Pressable
        onPress={onPrevious}
        disabled={disablePrevious}
        hitSlop={10}
        accessibilityLabel="Previous ayah"
        style={[styles.secondaryButton, disablePrevious && styles.disabled]}
      >
        <Ionicons name="play-skip-back" size={26} color={colors.textPrimary} />
      </Pressable>

      <Pressable
        onPress={onPlayPause}
        style={[styles.playButton, { backgroundColor: colors.primary }]}
        accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
      >
        <Ionicons name={isPlaying ? 'pause' : 'play'} size={30} color={colors.textOnDark} />
      </Pressable>

      <Pressable
        onPress={onNext}
        disabled={disableNext}
        hitSlop={10}
        accessibilityLabel="Next ayah"
        style={[styles.secondaryButton, disableNext && styles.disabled]}
      >
        <Ionicons name="play-skip-forward" size={26} color={colors.textPrimary} />
      </Pressable>

      <View style={styles.secondaryButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  secondaryButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.3,
  },
});
