import { useEffect } from 'react';
import { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

interface EntranceAnimationOptions {
  /** Stagger delay in ms, typically `index * 40`. */
  delay?: number;
  /** Vertical distance (px) the element slides up from. */
  distance?: number;
  duration?: number;
}

/**
 * Shared fade + slide-up entrance animation for list rows and cards.
 * Usage: `const style = useEntranceAnimation({ delay: index * 40 });`
 * then spread `style` onto an `<Animated.View>`.
 */
export function useEntranceAnimation({ delay = 0, distance = 12, duration = 320 }: EntranceAnimationOptions = {}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(delay, withTiming(1, { duration, easing: Easing.out(Easing.cubic) }));
  }, [delay, duration, progress]);

  return useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * distance }],
  }));
}
