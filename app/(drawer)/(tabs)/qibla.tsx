import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { Accelerometer, Magnetometer } from 'expo-sensors';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { ErrorState } from '../../../components/ui/ErrorState';
import { Header } from '../../../components/ui/Header';
import { SkeletonCompass } from '../../../components/ui/Skeleton';
import { fontFamily, fontSize, radii, spacing } from '../../../constants';
import { useDrawerNavigation } from '../../../hooks/useDrawerNavigation';
import { useHaptics } from '../../../hooks/useHaptics';
import { useTheme } from '../../../hooks/useTheme';
import {
  getDistanceToKaabaKm,
  getQiblaBearing,
  headingFromSensors,
  shortestRotation,
  smoothHeading,
} from '../../../utils/qibla';

const COMPASS_SIZE = 300;
const RADIUS = COMPASS_SIZE / 2;
const ALIGN_THRESHOLD_DEG = 4;
const SMOOTHING_ALPHA = 0.15;

function polarOffset(angleDeg: number, radius: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: radius * Math.sin(rad), y: -radius * Math.cos(rad) };
}

const COMPASS_LABELS = [
  { label: 'N', angle: 0 },
  { label: 'E', angle: 90 },
  { label: 'S', angle: 180 },
  { label: 'W', angle: 270 },
];

const TICKS = Array.from({ length: 12 }, (_, i) => i * 30).filter((a) => a % 90 !== 0);

export default function QiblaScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const navigation = useDrawerNavigation();
  const insets = useSafeAreaInsets();
  const { light, success } = useHaptics();

  const [permissionDenied, setPermissionDenied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qiblaBearing, setQiblaBearing] = useState<number | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [headingAccuracy, setHeadingAccuracy] = useState(0);
  const [isAligned, setIsAligned] = useState(false);
  const [displayRotation, setDisplayRotation] = useState(0);
  const [session, setSession] = useState(0);

  const smoothedHeadingRef = useRef(0);
  const ringRotation = useSharedValue(0);
  const wasAligned = useRef(false);

  const applyHeading = useCallback(
    (raw: number, accuracy = 0) => {
      smoothedHeadingRef.current = smoothHeading(smoothedHeadingRef.current, raw, SMOOTHING_ALPHA);
      setHeadingAccuracy(accuracy);
      ringRotation.value = withTiming(-smoothedHeadingRef.current, { duration: 120 });
      setDisplayRotation(smoothedHeadingRef.current);
    },
    [ringRotation]
  );

  const applyLocation = useCallback((latitude: number, longitude: number) => {
    setQiblaBearing(getQiblaBearing(latitude, longitude));
    setDistanceKm(getDistanceToKaabaKm(latitude, longitude));
    setError(null);
    setPermissionDenied(false);
  }, []);

  const retry = useCallback(() => {
    setPermissionDenied(false);
    setError(null);
    setQiblaBearing(null);
    setSession((value) => value + 1);
  }, []);

  useEffect(() => {
    let mounted = true;
    let locationSub: Location.LocationSubscription | null = null;
    let headingSub: Location.LocationSubscription | null = null;
    let magnetometerSub: { remove: () => void } | null = null;
    let accelerometerSub: { remove: () => void } | null = null;
    const accel = { x: 0, y: 0, z: 1 };

    const start = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!mounted) return;
        if (status !== 'granted') {
          setPermissionDenied(true);
          return;
        }

        const last = await Location.getLastKnownPositionAsync();
        if (last && mounted) {
          applyLocation(last.coords.latitude, last.coords.longitude);
        }

        const position = await Promise.race([
          Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
          new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error('location-timeout')), 8000);
          }),
        ]).catch(() => last ?? null);

        if (!mounted) return;
        if (position) {
          applyLocation(position.coords.latitude, position.coords.longitude);
        } else if (!last) {
          setError('Unable to determine your location.');
          return;
        }

        locationSub = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Balanced, timeInterval: 4000, distanceInterval: 8 },
          (next) => {
            if (!mounted) return;
            applyLocation(next.coords.latitude, next.coords.longitude);
          }
        );

        const magnetometerAvailable = await Magnetometer.isAvailableAsync();
        if (magnetometerAvailable) {
          const accelAvailable = await Accelerometer.isAvailableAsync();
          if (accelAvailable) {
            Accelerometer.setUpdateInterval(80);
            accelerometerSub = Accelerometer.addListener(({ x, y, z }) => {
              accel.x = x;
              accel.y = y;
              accel.z = z;
            });
          }
          Magnetometer.setUpdateInterval(80);
          magnetometerSub = Magnetometer.addListener(({ x, y, z }) => {
            if (!mounted) return;
            applyHeading(headingFromSensors(x, y, z, accel.x, accel.y, accel.z), 3);
          });
        } else {
          headingSub = await Location.watchHeadingAsync((heading) => {
            if (!mounted) return;
            const raw = heading.trueHeading >= 0 ? heading.trueHeading : heading.magHeading;
            if (!Number.isFinite(raw) || raw < 0) return;
            applyHeading(raw, heading.accuracy ?? 0);
          });
        }
      } catch {
        if (mounted) setError('Unable to determine your location.');
      }
    };

    void start();

    return () => {
      mounted = false;
      locationSub?.remove();
      headingSub?.remove();
      magnetometerSub?.remove();
      accelerometerSub?.remove();
    };
  }, [applyHeading, applyLocation, session]);

  const rotationDeg =
    qiblaBearing !== null ? Math.round(shortestRotation(qiblaBearing, displayRotation)) : 0;

  useEffect(() => {
    const aligned = qiblaBearing !== null && Math.abs(rotationDeg) <= ALIGN_THRESHOLD_DEG;
    setIsAligned(aligned);
    if (aligned && !wasAligned.current) {
      void success();
    } else if (!aligned && wasAligned.current) {
      void light();
    }
    wasAligned.current = aligned;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rotationDeg, qiblaBearing]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${ringRotation.value}deg` }],
  }));

  const counterStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-ringRotation.value}deg` }],
  }));

  const showCalibrationHint = headingAccuracy > 0 && headingAccuracy < 2;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <Header
        title="Qibla Finder"
        onMenuPress={() => navigation.openDrawer()}
        onSearchPress={() => router.push('/search')}
      />

      {permissionDenied ? (
        <ErrorState
          message="Location access is needed to find the Qibla direction."
          onRetry={retry}
        />
      ) : error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : qiblaBearing === null ? (
        <SkeletonCompass />
      ) : (
        <View style={styles.body}>
          {showCalibrationHint ? (
            <View style={[styles.calibrationBanner, { backgroundColor: colors.cardMuted }]}>
              <Ionicons name="sync-outline" size={16} color={colors.warning} />
              <Text style={[styles.calibrationText, { color: colors.textSecondary }]}>
                Move your phone in a figure-8 to calibrate the compass
              </Text>
            </View>
          ) : null}

          <View style={styles.compassWrap}>
            {/* Fixed pointer — always represents the direction the phone faces */}
            <View style={[styles.fixedPointer, { borderBottomColor: colors.primary }]} />

            <LinearGradient
              colors={isAligned ? [colors.success, colors.heroGradientEnd] : [colors.heroGradientStart, colors.heroGradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.compassGlow}
            />

            <View style={[styles.compass, { borderColor: colors.border, backgroundColor: colors.card }]}>
              <Animated.View style={[styles.ring, ringStyle]}>
                {TICKS.map((angle) => {
                  const { x, y } = polarOffset(angle, RADIUS - 14);
                  return (
                    <View
                      key={angle}
                      style={[
                        styles.tick,
                        { backgroundColor: colors.border, transform: [{ translateX: x }, { translateY: y }, { rotate: `${angle}deg` }] },
                      ]}
                    />
                  );
                })}

                {COMPASS_LABELS.map(({ label, angle }) => {
                  const { x, y } = polarOffset(angle, RADIUS - 28);
                  return (
                    <Animated.View
                      key={label}
                      style={[styles.compassLabelWrap, { transform: [{ translateX: x }, { translateY: y }] }, counterStyle]}
                    >
                      <Text
                        style={[
                          styles.compassLabel,
                          { color: label === 'N' ? colors.primary : colors.textSecondary },
                        ]}
                      >
                        {label}
                      </Text>
                    </Animated.View>
                  );
                })}

                {(() => {
                  const { x, y } = polarOffset(qiblaBearing, RADIUS - 44);
                  return (
                    <Animated.View
                      style={[styles.kaabaMarker, { transform: [{ translateX: x }, { translateY: y }] }, counterStyle]}
                    >
                      <View style={[styles.kaabaBadge, { backgroundColor: isAligned ? colors.success : colors.primary }]}>
                        <FontAwesome5 name="kaaba" solid size={14} color={colors.textOnDark} />
                      </View>
                    </Animated.View>
                  );
                })()}
              </Animated.View>

              <View style={styles.compassCenter}>
                <Text style={[styles.degree, { color: colors.textPrimary }]}>{Math.round(qiblaBearing)}°</Text>
                <Text style={[styles.caption, { color: colors.textSecondary }]}>Qibla bearing</Text>
              </View>
            </View>
          </View>

          {distanceKm !== null ? (
            <Text style={[styles.distanceText, { color: colors.textSecondary }]}>
              {Math.round(distanceKm).toLocaleString()} km to the Kaaba
            </Text>
          ) : null}

          <View
            style={[
              styles.instructionPill,
              { backgroundColor: isAligned ? colors.success : colors.cardMuted },
            ]}
          >
            {isAligned ? <Ionicons name="checkmark-circle" size={16} color={colors.textOnDark} /> : null}
            <Text style={[styles.instructionText, { color: isAligned ? colors.textOnDark : colors.textPrimary }]}>
              {isAligned
                ? 'You are facing the Qibla'
                : `Rotate ${Math.abs(rotationDeg)}° to the ${rotationDeg > 0 ? 'right' : 'left'}`}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    alignItems: 'center',
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  calibrationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    marginBottom: spacing.lg,
  },
  calibrationText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
  },
  compassWrap: {
    width: COMPASS_SIZE,
    height: COMPASS_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  fixedPointer: {
    position: 'absolute',
    top: -6,
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    zIndex: 2,
  },
  compassGlow: {
    position: 'absolute',
    width: COMPASS_SIZE + 16,
    height: COMPASS_SIZE + 16,
    borderRadius: (COMPASS_SIZE + 16) / 2,
    opacity: 0.18,
  },
  compass: {
    width: COMPASS_SIZE,
    height: COMPASS_SIZE,
    borderRadius: RADIUS,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ring: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    position: 'absolute',
    width: 2,
    height: 8,
  },
  compassLabelWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  compassLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.sm,
  },
  kaabaMarker: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kaabaBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compassCenter: {
    alignItems: 'center',
  },
  degree: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.display,
  },
  caption: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
  },
  distanceText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    marginBottom: spacing.lg,
  },
  instructionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
  },
  instructionText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
  },
});
