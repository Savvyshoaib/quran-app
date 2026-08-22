import React, { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { radii } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/** Shimmering loading placeholder — replaces bare spinners on data screens. */
export function Skeleton({ width = '100%', height = 16, radius = radii.sm, style }: SkeletonProps) {
  const { colors } = useTheme();
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius, backgroundColor: colors.cardMuted },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function SkeletonSurahRow() {
  return (
    <View style={styles.row}>
      <Skeleton width={36} height={36} radius={10} />
      <View style={styles.rowText}>
        <Skeleton width="55%" height={14} />
        <Skeleton width="35%" height={11} style={{ marginTop: 6 }} />
      </View>
      <Skeleton width={28} height={20} />
    </View>
  );
}

export function SkeletonList({ count = 6 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonSurahRow key={i} />
      ))}
    </View>
  );
}

export function SkeletonAyah() {
  return (
    <View style={styles.ayah}>
      <View style={styles.ayahHeader}>
        <Skeleton width={56} height={22} radius={11} />
        <Skeleton width={20} height={12} />
      </View>
      <Skeleton width="92%" height={22} style={styles.ayahLine} />
      <Skeleton width="78%" height={22} style={styles.ayahLine} />
      <Skeleton width="100%" height={13} style={{ marginTop: 10 }} />
      <Skeleton width="88%" height={13} style={{ marginTop: 8 }} />
    </View>
  );
}

export function SkeletonAyahList({ count = 5 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonAyah key={i} />
      ))}
    </View>
  );
}

export function SkeletonFeaturedAyah() {
  return (
    <View style={styles.featured}>
      <Skeleton width="40%" height={12} />
      <Skeleton width="100%" height={24} style={{ marginTop: 16 }} />
      <Skeleton width="86%" height={24} style={{ marginTop: 10 }} />
      <Skeleton width="100%" height={13} style={{ marginTop: 18 }} />
      <Skeleton width="72%" height={13} style={{ marginTop: 8 }} />
    </View>
  );
}

export function SkeletonCompass() {
  return (
    <View style={styles.compassWrap}>
      <Skeleton width={220} height={220} radius={110} />
      <Skeleton width="50%" height={14} style={{ marginTop: 24 }} />
      <Skeleton width="30%" height={12} style={{ marginTop: 10 }} />
    </View>
  );
}

const PARAGRAPH_LINE_WIDTHS: `${number}%`[] = ['100%', '95%', '88%', '100%', '70%'];

/** Body-text-shaped skeleton for Tafsir/article-style loading states. */
export function SkeletonParagraph({ lines = 6, style }: { lines?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.paragraph, style]}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          width={PARAGRAPH_LINE_WIDTHS[i % PARAGRAPH_LINE_WIDTHS.length]}
          height={13}
          style={styles.paragraphLine}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  rowText: {
    flex: 1,
  },
  paragraph: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  paragraphLine: {
    marginBottom: 12,
  },
  ayah: {
    paddingVertical: 18,
  },
  ayahHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  ayahLine: {
    marginTop: 8,
    alignSelf: 'flex-end',
  },
  featured: {
    paddingVertical: 8,
  },
  compassWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
});
