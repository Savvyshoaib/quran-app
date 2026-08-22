import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../components/ui/Button';
import { fontFamily, fontSize, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { supabase } from '../../services/supabase/client';

function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function paramsFromUrl(url: string): Record<string, string> {
  const hash = url.split('#')[1];
  const query = url.split('?')[1]?.split('#')[0];
  const raw = `${query ?? ''}&${hash ?? ''}`;
  const params: Record<string, string> = {};
  for (const part of raw.split('&')) {
    if (!part) continue;
    const [key, ...rest] = part.split('=');
    if (!key) continue;
    params[decodeURIComponent(key)] = decodeURIComponent(rest.join('='));
  }
  return params;
}

async function createSessionFromUrl(url: string): Promise<string | null> {
  if (!supabase) return 'Cloud sync is not configured yet.';

  const parsed = Linking.parse(url);
  const query = parsed.queryParams ?? {};
  const extra = paramsFromUrl(url);
  const code = firstParam(query.code) ?? extra.code;
  const accessToken = firstParam(query.access_token) ?? extra.access_token;
  const refreshToken = firstParam(query.refresh_token) ?? extra.refresh_token;
  const errorDescription =
    firstParam(query.error_description) ??
    firstParam(query.error) ??
    extra.error_description ??
    extra.error;

  if (errorDescription) return errorDescription;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return error?.message ?? null;
  }

  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    return error?.message ?? null;
  }

  return 'This confirmation link is missing a valid session.';
}

export default function AuthCallbackScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const url = Linking.useLinkingURL();
  const [status, setStatus] = useState<'working' | 'ready' | 'error'>('working');
  const [message, setMessage] = useState('Confirming your account…');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!url) return;
      const error = await createSessionFromUrl(url);
      if (cancelled) return;
      if (error) {
        setStatus('error');
        setMessage(error);
        return;
      }
      setStatus('ready');
      setMessage('Your account is verified. You can continue in the app.');
      router.replace('/(drawer)/(tabs)/home');
    })();
    return () => {
      cancelled = true;
    };
  }, [router, url]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Text style={[styles.title, { color: colors.textPrimary }]}>
        {status === 'error' ? 'Could not verify' : 'Almost there'}
      </Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>{message}</Text>
      {status === 'error' ? (
        <Button label="Back to Sign In" onPress={() => router.replace('/auth/sign-in')} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  title: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.xxl,
  },
  body: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
    lineHeight: fontSize.base * 1.5,
  },
});
