import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { AuthTextField } from '../../components/auth/AuthTextField';
import { Button } from '../../components/ui/Button';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/authStore';

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export default function SignUpScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const signUp = useAuthStore((s) => s.signUp);
  const isLoading = useAuthStore((s) => s.isLoading);
  const clearError = useAuthStore((s) => s.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  const headerStyle = useEntranceAnimation({ delay: 0 });
  const fieldStyle1 = useEntranceAnimation({ delay: 80 });
  const fieldStyle2 = useEntranceAnimation({ delay: 130 });
  const fieldStyle3 = useEntranceAnimation({ delay: 180 });
  const actionsStyle = useEntranceAnimation({ delay: 240 });
  const confirmStyle = useEntranceAnimation({ delay: 0, distance: 16 });

  const validate = () => {
    let valid = true;
    if (!email.trim()) {
      setEmailError('Email is required.');
      valid = false;
    } else if (!isValidEmail(email)) {
      setEmailError('Enter a valid email address.');
      valid = false;
    } else {
      setEmailError(null);
    }

    if (!password) {
      setPasswordError('Password is required.');
      valid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      valid = false;
    } else {
      setPasswordError(null);
    }

    if (!confirmPassword) {
      setConfirmError('Please confirm your password.');
      valid = false;
    } else if (confirmPassword !== password) {
      setConfirmError('Passwords do not match.');
      valid = false;
    } else {
      setConfirmError(null);
    }

    return valid;
  };

  const handleSignUp = async () => {
    setFormError(null);
    clearError();
    if (!validate()) return;

    const { error, needsEmailConfirmation } = await signUp(email.trim(), password);
    if (error) {
      setFormError(error);
      return;
    }
    if (needsEmailConfirmation) {
      setAwaitingConfirmation(true);
      return;
    }
    router.replace('/(drawer)/(tabs)/home');
  };

  if (awaitingConfirmation) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} hitSlop={8} accessibilityLabel="Go back" accessibilityRole="button">
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Sign Up</Text>
          <View style={styles.headerSpacer} />
        </View>
        <Animated.View style={[styles.confirmWrap, confirmStyle]}>
          <View style={[styles.confirmIconWrap, { backgroundColor: colors.cardMuted }]}>
            <Ionicons name="mail-open-outline" size={40} color={colors.primary} />
          </View>
          <Text style={[styles.title, styles.centerText, { color: colors.textPrimary }]}>Check your email</Text>
          <Text style={[styles.subtitle, styles.centerText, { color: colors.textSecondary }]}>
            We sent a confirmation link to {email.trim()}. Tap the link to activate your account, then sign in.
          </Text>
          <Button
            label="Back to Sign In"
            size="lg"
            onPress={() => router.replace('/auth/sign-in')}
            accessibilityLabel="Back to sign in"
            style={styles.button}
          />
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} accessibilityLabel="Go back" accessibilityRole="button">
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Sign Up</Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
        keyboardVerticalOffset={insets.top + 56}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={headerStyle}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Create your account</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Optional — your bookmarks, reading progress, and preferences will sync across devices.
            </Text>
          </Animated.View>

          {formError ? (
            <View style={[styles.errorBanner, { backgroundColor: colors.error + '1A', borderColor: colors.error }]}>
              <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
              <Text style={[styles.errorText, { color: colors.error }]}>{formError}</Text>
            </View>
          ) : null}

          <Animated.View style={fieldStyle1}>
            <AuthTextField
              label="Email"
              value={email}
              onChangeText={(v) => {
                setEmail(v);
                if (emailError) setEmailError(null);
              }}
              placeholder="you@example.com"
              error={emailError}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              icon="mail-outline"
              returnKeyType="next"
            />
          </Animated.View>

          <Animated.View style={fieldStyle2}>
            <AuthTextField
              label="Password"
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                if (passwordError) setPasswordError(null);
              }}
              placeholder="At least 6 characters"
              error={passwordError}
              secureTextEntry
              autoComplete="password-new"
              textContentType="newPassword"
              icon="lock-closed-outline"
              returnKeyType="next"
            />
          </Animated.View>

          <Animated.View style={fieldStyle3}>
            <AuthTextField
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={(v) => {
                setConfirmPassword(v);
                if (confirmError) setConfirmError(null);
              }}
              placeholder="Re-enter your password"
              error={confirmError}
              secureTextEntry
              autoComplete="password-new"
              textContentType="newPassword"
              icon="lock-closed-outline"
              returnKeyType="go"
              onSubmitEditing={handleSignUp}
            />
          </Animated.View>

          <Animated.View style={actionsStyle}>
            <Button
              label="Sign Up"
              size="lg"
              onPress={handleSignUp}
              loading={isLoading}
              accessibilityLabel="Create account"
              style={styles.button}
            />

            <Pressable
              onPress={() => router.replace('/(drawer)/(tabs)/home')}
              hitSlop={8}
              style={styles.guestLink}
              accessibilityRole="button"
              accessibilityLabel="Continue as guest"
            >
              <Text style={[styles.guestText, { color: colors.textTertiary }]}>Continue as Guest</Text>
            </Pressable>

            <View style={styles.signUpRow}>
              <Text style={[styles.signUpText, { color: colors.textSecondary }]}>Already have an account?</Text>
              <Pressable
                onPress={() => router.replace('/auth/sign-in')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Go to sign in"
              >
                <Text style={[styles.linkText, { color: colors.primary }]}> Sign in</Text>
              </Pressable>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  headerTitle: {
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.md,
  },
  headerSpacer: {
    width: 24,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  title: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.xxl,
  },
  centerText: {
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
    marginTop: spacing.xs,
    lineHeight: fontSize.base * 1.4,
    marginBottom: spacing.xl,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    flex: 1,
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
  },
  button: {
    width: '100%',
  },
  signUpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  signUpText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
  },
  linkText: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.sm,
  },
  confirmWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  confirmIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  guestLink: {
    alignItems: 'center',
    marginTop: spacing.lg,
    minHeight: 44,
    justifyContent: 'center',
  },
  guestText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
    textDecorationLine: 'underline',
  },
});
