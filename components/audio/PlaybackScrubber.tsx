import React, { useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import { radii } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

interface PlaybackScrubberProps {
  /** 0..1 */
  progress: number;
  onSeek: (fraction: number) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));

export function PlaybackScrubber({ progress, onSeek, disabled, accessibilityLabel }: PlaybackScrubberProps) {
  const { colors } = useTheme();
  const [trackWidth, setTrackWidth] = useState(0);
  const [dragFraction, setDragFraction] = useState<number | null>(null);
  const widthRef = useRef(0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onPanResponderGrant: (e) => {
        if (widthRef.current <= 0) return;
        setDragFraction(clamp(e.nativeEvent.locationX / widthRef.current));
      },
      onPanResponderMove: (e) => {
        if (widthRef.current <= 0) return;
        setDragFraction(clamp(e.nativeEvent.locationX / widthRef.current));
      },
      onPanResponderRelease: (e) => {
        if (widthRef.current <= 0) return;
        const fraction = clamp(e.nativeEvent.locationX / widthRef.current);
        setDragFraction(null);
        onSeek(fraction);
      },
      onPanResponderTerminate: () => setDragFraction(null),
    })
  ).current;

  const displayed = dragFraction ?? clamp(progress);

  return (
    <View
      {...panResponder.panHandlers}
      onLayout={(e) => {
        widthRef.current = e.nativeEvent.layout.width;
        setTrackWidth(e.nativeEvent.layout.width);
      }}
      style={[styles.track, { backgroundColor: colors.cardMuted }]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel ?? 'Playback position'}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(displayed * 100) }}
    >
      <View style={[styles.fill, { width: `${displayed * 100}%`, backgroundColor: colors.primary }]} />
      <View
        style={[
          styles.thumb,
          {
            backgroundColor: colors.primary,
            left: Math.max(0, Math.min(trackWidth - 14, displayed * trackWidth - 7)),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 6,
    borderRadius: radii.pill,
    width: '100%',
    justifyContent: 'center',
  },
  fill: {
    height: 6,
    borderRadius: radii.pill,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  thumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    top: -4,
  },
});
