import React, { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

interface GlowPulseProps {
  active: boolean;
  color: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Matches the wrapped content's border radius so the glow ring reads as "behind" it. */
  radius?: number;
  /** How far the glow halo bleeds out past the wrapped content's edges. */
  haloInset?: number;
}

/**
 * Wraps content (e.g. player artwork, a playing list row) with a soft
 * pulsing glow halo while `active` is true — used to indicate "this is
 * playing right now" without any harsh/flashy motion.
 */
export function GlowPulse({ active, color, children, style, radius = 24, haloInset = 14 }: GlowPulseProps) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (active) {
      pulse.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }), -1, true);
    } else {
      pulse.value = withTiming(0, { duration: 300 });
    }
  }, [active, pulse]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.28 + pulse.value * 0.42,
    transform: [{ scale: 1 + pulse.value * 0.08 }],
  }));

  return (
    <View style={[styles.wrap, style]}>
      {active ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.halo,
            {
              backgroundColor: color,
              borderRadius: radius + haloInset,
              top: -haloInset,
              left: -haloInset,
              right: -haloInset,
              bottom: -haloInset,
            },
            glowStyle,
          ]}
        />
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
