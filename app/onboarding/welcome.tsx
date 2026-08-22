import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { Button } from '../../components/ui/Button';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const heroStyle = useEntranceAnimation({ delay: 0, distance: 18 });
  const contentStyle = useEntranceAnimation({ delay: 150 });
  const footerStyle = useEntranceAnimation({ delay: 260 });

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Animated.View style={heroStyle}>
        <LinearGradient
          colors={[colors.heroGradientStart, colors.heroGradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Ionicons name="moon" size={96} color="rgba(255,255,255,0.25)" style={styles.motif} />
          <View style={styles.iconWrap}>
            <Ionicons name="book" size={40} color="#FFFFFF" />
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.View style={[styles.content, contentStyle]}>
        <Text style={[styles.appName, { color: colors.textPrimary }]}>Deen Quran</Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>
          A calm, distraction-free space to read, listen to, and reflect on the Quran at your own pace.
        </Text>
      </Animated.View>

      <Animated.View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }, footerStyle]}>
        <Button
          label="Get Started"
          size="lg"
          onPress={() => router.push('/onboarding/language')}
          accessibilityLabel="Get started with onboarding"
          style={styles.button}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hero: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    height: 260,
    borderRadius: radii.xxl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  motif: {
    position: 'absolute',
  },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  appName: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.display,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  tagline: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.md,
    textAlign: 'center',
    lineHeight: fontSize.md * 1.5,
  },
  footer: {
    paddingHorizontal: spacing.xl,
  },
  button: {
    width: '100%',
  },
});
