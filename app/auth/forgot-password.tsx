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

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const resetPassword = useAuthStore((s) => s.resetPassword);
  const isLoading = useAuthStore((s) => s.isLoading);
  const clearError = useAuthStore((s) => s.clearError);

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const headerStyle = useEntranceAnimation({ delay: 0 });
  const fieldStyle = useEntranceAnimation({ delay: 80 });
  const actionsStyle = useEntranceAnimation({ delay: 150 });
  const sentStyle = useEntranceAnimation({ delay: 0, distance: 16 });

  const handleReset = async () => {
    setFormError(null);
    clearError();

    if (!email.trim()) {
      setEmailError('Email is required.');
      return;
    }
    if (!isValidEmail(email)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError(null);

    const { error } = await resetPassword(email.trim());
    if (error) {
      setFormError(error);
      return;
    }
    setSent(true);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} accessibilityLabel="Go back" accessibilityRole="button">
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Reset Password</Text>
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
          {sent ? (
            <Animated.View style={[styles.confirmWrap, sentStyle]}>
              <View style={[styles.confirmIconWrap, { backgroundColor: colors.cardMuted }]}>
                <Ionicons name="checkmark-circle-outline" size={40} color={colors.success} />
              </View>
              <Text style={[styles.title, styles.centerText, { color: colors.textPrimary }]}>Check your email</Text>
              <Text style={[styles.subtitle, styles.centerText, { color: colors.textSecondary }]}>
                If an account exists for {email.trim()}, we sent a link to reset your password.
              </Text>
              <Button
                label="Back to Sign In"
                size="lg"
                onPress={() => router.replace('/auth/sign-in')}
                accessibilityLabel="Back to sign in"
                style={styles.button}
              />
            </Animated.View>
          ) : (
            <>
              <Animated.View style={headerStyle}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>Forgot your password?</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                  Enter the email linked to your account and we'll send you a reset link.
                </Text>
              </Animated.View>

              {formError ? (
                <View
                  style={[styles.errorBanner, { backgroundColor: colors.error + '1A', borderColor: colors.error }]}
                >
                  <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
                  <Text style={[styles.errorText, { color: colors.error }]}>{formError}</Text>
                </View>
              ) : null}

              <Animated.View style={fieldStyle}>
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
                  returnKeyType="go"
                  onSubmitEditing={handleReset}
                />
              </Animated.View>

              <Animated.View style={actionsStyle}>
                <Button
                  label="Send Reset Link"
                  size="lg"
                  onPress={handleReset}
                  loading={isLoading}
                  accessibilityLabel="Send reset link"
                  style={styles.button}
                />
              </Animated.View>
            </>
          )}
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
  confirmWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: spacing.xxl,
  },
  confirmIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
});
