import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { fontFamily, fontSize, spacing } from '../constants';
import { useTheme } from '../hooks/useTheme';
import { usePrefsStore } from '../store/prefsStore';

const SPLASH_DURATION_MS = 2800;

export default function AnimatedSplashScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const hasCompletedOnboarding = usePrefsStore((s) => s.hasCompletedOnboarding);

  const iconScale = useSharedValue(0.55);
  const iconOpacity = useSharedValue(0);
  const ring = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleTranslate = useSharedValue(14);
  const arabicOpacity = useSharedValue(0);
  const line = useSharedValue(0);

  useEffect(() => {
    iconOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
    iconScale.value = withSequence(
      withSpring(1.12, { damping: 9, stiffness: 130 }),
      withSpring(1, { damping: 11, stiffness: 150 })
    );
    ring.value = withDelay(
      200,
      withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.ease) }), -1, true)
    );
    arabicOpacity.value = withDelay(320, withTiming(1, { duration: 520 }));
    titleOpacity.value = withDelay(480, withTiming(1, { duration: 500 }));
    titleTranslate.value = withDelay(480, withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) }));
    line.value = withDelay(700, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) }));

    const timer = setTimeout(() => {
      router.replace(hasCompletedOnboarding ? '/(drawer)/(tabs)/home' : '/onboarding/welcome');
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, [hasCompletedOnboarding, iconOpacity, iconScale, ring, titleOpacity, titleTranslate, arabicOpacity, line, router]);

  const iconStyle = useAnimatedStyle(() => ({
    opacity: iconOpacity.value,
    transform: [{ scale: iconScale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    opacity: interpolate(ring.value, [0, 1], [0.18, 0.42]),
    transform: [{ scale: interpolate(ring.value, [0, 1], [1, 1.18]) }],
  }));

  const outerRingStyle = useAnimatedStyle(() => ({
    opacity: interpolate(ring.value, [0, 1], [0.1, 0.28]),
    transform: [{ scale: interpolate(ring.value, [0, 1], [1.08, 1.32]) }],
  }));

  const arabicStyle = useAnimatedStyle(() => ({
    opacity: arabicOpacity.value,
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslate.value }],
  }));

  const lineStyle = useAnimatedStyle(() => ({
    opacity: line.value,
    transform: [{ scaleX: line.value }],
  }));

  return (
    <LinearGradient
      colors={[colors.heroGradientStart, colors.heroGradientEnd]}
      start={{ x: 0.05, y: 0 }}
      end={{ x: 0.95, y: 1 }}
      style={styles.container}
    >
      <View style={styles.markWrap}>
        <Animated.View style={[styles.halo, styles.haloOuter, outerRingStyle]} />
        <Animated.View style={[styles.halo, ringStyle]} />
        <Animated.View style={[styles.iconWrap, iconStyle]}>
          <Ionicons name="moon" size={46} color="#FFFFFF" />
        </Animated.View>
      </View>

      <Animated.Text style={[styles.arabic, arabicStyle]}>القرآن الكريم</Animated.Text>
      <Animated.View style={titleStyle}>
        <Text style={styles.title}>Deen Quran</Text>
        <Text style={styles.subtitle}>Read · Listen · Reflect</Text>
      </Animated.View>
      <Animated.View style={[styles.line, lineStyle]} />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  markWrap: {
    width: 168,
    height: 168,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  halo: {
    position: 'absolute',
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  haloOuter: {
    width: 132,
    height: 132,
    borderRadius: 66,
  },
  iconWrap: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  arabic: {
    fontFamily: fontFamily.arabicRegular,
    fontSize: 34,
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 4,
  },
  title: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.xxl,
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.6,
  },
  subtitle: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.86)',
    textAlign: 'center',
    marginTop: 6,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  line: {
    width: 72,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.55)',
    marginTop: spacing.md,
  },
});
