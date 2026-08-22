import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../../components/ui/Card';
import { Divider } from '../../components/ui/Divider';
import { Header } from '../../components/ui/Header';
import { Button } from '../../components/ui/Button';
import { SettingsRow } from '../../components/ui/SettingsRow';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { isSupabaseConfigured } from '../../services/supabase/client';
import { useAuthStore } from '../../store/authStore';

export default function AccountScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const signOut = useAuthStore((s) => s.signOut);

  const isSignedIn = Boolean(user);

  const confirmSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => void signOut() },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="Account" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {isSignedIn ? (
          <>
            <Card style={styles.profileCard}>
              <View style={[styles.avatarWrap, { backgroundColor: colors.cardMuted }]}>
                <Ionicons name="person" size={28} color={colors.primary} />
              </View>
              <Text style={[styles.email, { color: colors.textPrimary }]} numberOfLines={1}>
                {user?.email ?? 'Signed in'}
              </Text>
              <Text style={[styles.signedInNote, { color: colors.textSecondary }]}>
                Your account is connected to cloud sync.
              </Text>
            </Card>

            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>What's synced</Text>
            <Card style={styles.card}>
              <SettingsRow icon="bookmark-outline" label="Bookmarks" description="Saved Ayahs and collections" />
              <Divider style={styles.rowDivider} />
              <SettingsRow icon="stats-chart-outline" label="Reading progress" description="Last read and streaks" />
              <Divider style={styles.rowDivider} />
              <SettingsRow icon="options-outline" label="Preferences" description="Language, reciter, reading style" />
            </Card>

            <Card style={[styles.card, styles.signOutCard]}>
              <SettingsRow icon="log-out-outline" label="Sign Out" onPress={confirmSignOut} />
            </Card>
          </>
        ) : (
          <>
            <LinearGradient
              colors={[colors.heroGradientStart, colors.heroGradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.hero}
            >
              <View style={styles.heroIconWrap}>
                <Ionicons name="cloud-upload-outline" size={32} color="#FFFFFF" />
              </View>
              <Text style={styles.heroTitle}>Sync across devices</Text>
              <Text style={styles.heroSubtitle}>
                Sync your bookmarks, reading progress, and preferences across devices.
              </Text>
            </LinearGradient>

            {!isSupabaseConfigured ? (
              <View style={[styles.notice, { backgroundColor: colors.cardMuted, borderColor: colors.border }]}>
                <Ionicons name="information-circle-outline" size={18} color={colors.textSecondary} />
                <Text style={[styles.noticeText, { color: colors.textSecondary }]}>
                  Cloud sync isn't set up yet in this build. Sign-in will be available once it's configured.
                </Text>
              </View>
            ) : null}

            <Button
              label="Sign In"
              size="lg"
              onPress={() => router.push('/auth/sign-in')}
              loading={isLoading}
              disabled={!isSupabaseConfigured}
              accessibilityLabel="Sign in to your account"
              style={styles.button}
            />
            <Button
              label="Create Account"
              size="lg"
              variant="secondary"
              onPress={() => router.push('/auth/sign-up')}
              disabled={!isSupabaseConfigured}
              accessibilityLabel="Create a new account"
              style={styles.secondaryButton}
            />

            <Text style={[styles.guestNote, { color: colors.textTertiary }]}>
              Signing in is entirely optional — you can keep reading and listening as a guest.
            </Text>
          </>
        )}

        <View style={{ height: insets.bottom }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  hero: {
    borderRadius: radii.xxl,
    padding: spacing.xl,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  heroIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  heroTitle: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.xl,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  heroSubtitle: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: fontSize.sm * 1.5,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.sm,
    marginTop: spacing.lg,
  },
  noticeText: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    lineHeight: fontSize.xs * 1.5,
  },
  button: {
    width: '100%',
    marginTop: spacing.xl,
  },
  secondaryButton: {
    width: '100%',
    marginTop: spacing.sm,
  },
  guestNote: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    textAlign: 'center',
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  profileCard: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  avatarWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  email: {
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.lg,
  },
  signedInNote: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    marginTop: spacing.xxs,
    textAlign: 'center',
  },
  sectionLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  card: {
    gap: 0,
  },
  rowDivider: {
    marginLeft: 0,
  },
  signOutCard: {
    marginTop: spacing.lg,
  },
});
