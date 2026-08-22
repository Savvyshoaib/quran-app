import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { Button } from '../../components/ui/Button';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';
import { isSupabaseConfigured } from '../../services/supabase/client';

export default function AuthWelcomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const heroStyle = useEntranceAnimation({ delay: 0, distance: 18 });
  const contentStyle = useEntranceAnimation({ delay: 140 });
  const footerStyle = useEntranceAnimation({ delay: 240 });

  const goHome = () => router.replace('/(drawer)/(tabs)/home');

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Animated.View style={heroStyle}>
        <LinearGradient
          colors={[colors.heroGradientStart, colors.heroGradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Ionicons name="moon" size={96} color="rgba(255,255,255,0.22)" style={styles.motif} />
          <View style={styles.iconWrap}>
            <Ionicons name="book" size={38} color="#FFFFFF" />
          </View>
          <Text style={styles.heroArabic}>القرآن الكريم</Text>
        </LinearGradient>
      </Animated.View>

      <Animated.View style={[styles.content, contentStyle]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Save your journey</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Create an account to sync bookmarks, streaks, and reading progress across devices — or continue as a guest.
        </Text>
      </Animated.View>

      <Animated.View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }, footerStyle]}>
        <Button
          label="Create Account"
          size="lg"
          onPress={() => router.push('/auth/sign-up')}
          disabled={!isSupabaseConfigured}
          accessibilityLabel="Create an account"
          style={styles.button}
        />
        <Button
          label="Sign In"
          size="lg"
          variant="secondary"
          onPress={() => router.push('/auth/sign-in')}
          disabled={!isSupabaseConfigured}
          accessibilityLabel="Sign in to an existing account"
          style={styles.button}
        />
        <Pressable
          onPress={goHome}
          style={styles.guestLink}
          accessibilityRole="button"
          accessibilityLabel="Continue as guest"
        >
          <Text style={[styles.guestText, { color: colors.textSecondary }]}>Continue as Guest</Text>
        </Pressable>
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
    height: 240,
    borderRadius: radii.xxl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  motif: {
    position: 'absolute',
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  heroArabic: {
    fontFamily: fontFamily.arabicRegular,
    fontSize: 26,
    color: 'rgba(255,255,255,0.92)',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  title: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.xxl,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: fontSize.base * 1.5,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  button: {
    width: '100%',
  },
  guestLink: {
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  guestText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
    textDecorationLine: 'underline',
  },
});
