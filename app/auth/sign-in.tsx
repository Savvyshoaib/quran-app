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

export default function SignInScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const signIn = useAuthStore((s) => s.signIn);
  const isLoading = useAuthStore((s) => s.isLoading);
  const clearError = useAuthStore((s) => s.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const headerStyle = useEntranceAnimation({ delay: 0 });
  const fieldStyle1 = useEntranceAnimation({ delay: 80 });
  const fieldStyle2 = useEntranceAnimation({ delay: 130 });
  const actionsStyle = useEntranceAnimation({ delay: 200 });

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

    return valid;
  };

  const handleSignIn = async () => {
    setFormError(null);
    clearError();
    if (!validate()) return;

    const { error } = await signIn(email.trim(), password);
    if (error) {
      setFormError(error);
      return;
    }
    router.replace('/(drawer)/(tabs)/home');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} accessibilityLabel="Go back" accessibilityRole="button">
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Sign In</Text>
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
            <Text style={[styles.title, { color: colors.textPrimary }]}>Welcome back</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Sign in to sync your bookmarks, progress, and preferences across devices.
            </Text>
          </Animated.View>

          {formError ? (
            <View style={[styles.errorBanner, { backgroundColor: colors.error + '1A', borderColor: colors.error }]}>
              <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
              <Text style={[styles.errorText, { color: colors.error }]}>{formError}</Text>
            </View>
          ) : null}

          <Animated.View style={[styles.form, fieldStyle1]}>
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
              placeholder="Your password"
              error={passwordError}
              secureTextEntry
              autoComplete="password"
              textContentType="password"
              icon="lock-closed-outline"
              returnKeyType="go"
              onSubmitEditing={handleSignIn}
            />
          </Animated.View>

          <Pressable
            onPress={() => router.push('/auth/forgot-password')}
            hitSlop={8}
            style={styles.forgotLink}
            accessibilityRole="button"
            accessibilityLabel="Forgot password"
          >
            <Text style={[styles.linkText, { color: colors.primary }]}>Forgot password?</Text>
          </Pressable>

          <Animated.View style={actionsStyle}>
            <Button
              label="Sign In"
              size="lg"
              onPress={handleSignIn}
              loading={isLoading}
              accessibilityLabel="Sign in"
              style={styles.button}
            />

            <View style={styles.signUpRow}>
              <Text style={[styles.signUpText, { color: colors.textSecondary }]}>Don't have an account?</Text>
              <Pressable
                onPress={() => router.push('/auth/sign-up')}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Go to sign up"
              >
                <Text style={[styles.linkText, { color: colors.primary }]}> Sign up</Text>
              </Pressable>
            </View>

            <Pressable
              onPress={() => router.replace('/(drawer)/(tabs)/home')}
              hitSlop={8}
              style={styles.guestLink}
              accessibilityRole="button"
              accessibilityLabel="Continue as guest"
            >
              <Text style={[styles.guestText, { color: colors.textTertiary }]}>Continue as Guest</Text>
            </Pressable>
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
  form: {
    marginTop: 0,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginBottom: spacing.lg,
    minHeight: 32,
    justifyContent: 'center',
  },
  linkText: {
    fontFamily: fontFamily.bodySemiBold,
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
  guestLink: {
    alignItems: 'center',
    marginTop: spacing.xl,
    minHeight: 44,
    justifyContent: 'center',
  },
  guestText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
    textDecorationLine: 'underline',
  },
});
