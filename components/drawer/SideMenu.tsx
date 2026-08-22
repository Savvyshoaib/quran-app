import { Ionicons } from '@expo/vector-icons';
import { type Href, useRouter } from 'expo-router';
import type { DrawerContentComponentProps } from 'expo-router/drawer';
import { DrawerContentScrollView } from 'expo-router/drawer';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SegmentedControl } from '../ui/SegmentedControl';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore, type ThemePreference } from '../../store/themeStore';

interface MenuLink {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  route: string;
}

const LINKS: MenuLink[] = [
  { key: 'listen', icon: 'headset-outline', label: 'Listen', route: '/listen' },
  { key: 'search', icon: 'search-outline', label: 'Search', route: '/search' },
  { key: 'bookmarks', icon: 'bookmark-outline', label: 'Bookmarks', route: '/bookmarks' },
  { key: 'history', icon: 'time-outline', label: 'Reading History', route: '/bookmarks/history' },
  { key: 'progress', icon: 'stats-chart-outline', label: 'Daily Progress', route: '/progress/daily' },
  { key: 'ask-ai', icon: 'sparkles-outline', label: 'Ask about the Quran', route: '/ai/ask' },
];

const SETTINGS_LINKS: MenuLink[] = [
  { key: 'settings', icon: 'settings-outline', label: 'Settings', route: '/settings' },
  { key: 'about', icon: 'information-circle-outline', label: 'About', route: '/settings/about' },
];

export function SideMenu(props: DrawerContentComponentProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const themePreference = useThemeStore((s) => s.preference);
  const setThemePreference = useThemeStore((s) => s.setPreference);

  const go = (route: string) => {
    props.navigation.closeDrawer();
    requestAnimationFrame(() => {
      router.push(route as Href);
    });
  };

  const renderLink = (link: MenuLink) => (
    <Pressable
      key={link.key}
      onPress={() => go(link.route)}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
      accessibilityRole="button"
      accessibilityLabel={link.label}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.cardMuted }]}>
        <Ionicons name={link.icon} size={18} color={colors.primary} />
      </View>
      <Text style={[styles.label, { color: colors.textPrimary }]}>{link.label}</Text>
    </Pressable>
  );

  return (
    <DrawerContentScrollView
      {...props}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + spacing.lg, paddingHorizontal: spacing.lg }}
    >
      <View style={styles.header}>
        <View style={[styles.logoWrap, { backgroundColor: colors.primary }]}>
          <Ionicons name="moon" size={20} color={colors.textOnDark} />
        </View>
        <Text style={[styles.appName, { color: colors.textPrimary }]}>Deen Quran</Text>
      </View>

      <Pressable
        onPress={() => go('/settings/account')}
        style={({ pressed }) => [styles.accountRow, { backgroundColor: colors.card, opacity: pressed ? 0.8 : 1 }]}
        accessibilityRole="button"
        accessibilityLabel={user ? 'Open account' : 'Sign in or create account'}
      >
        <View style={[styles.iconWrap, { backgroundColor: colors.cardMuted }]}>
          <Ionicons name={user ? 'person' : 'log-in-outline'} size={18} color={colors.primary} />
        </View>
        <View style={styles.accountText}>
          <Text style={[styles.accountTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            {user?.email ?? 'Sign in'}
          </Text>
          <Text style={[styles.accountHint, { color: colors.textSecondary }]}>
            {user ? 'Account & sync' : 'Create account or continue as guest'}
          </Text>
        </View>
      </Pressable>

      <View style={styles.section}>{LINKS.map(renderLink)}</View>

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />

      <View style={styles.section}>{SETTINGS_LINKS.map(renderLink)}</View>

      <View style={styles.themeBlock}>
        <Text style={[styles.themeLabel, { color: colors.textSecondary }]}>Appearance</Text>
        <SegmentedControl<ThemePreference>
          segments={[
            { label: 'Light', value: 'light' },
            { label: 'Dark', value: 'dark' },
            { label: 'System', value: 'system' },
          ]}
          value={themePreference}
          onChange={setThemePreference}
        />
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  logoWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.md,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radii.lg,
    padding: spacing.sm,
    marginBottom: spacing.lg,
  },
  accountText: {
    flex: 1,
  },
  accountTitle: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.sm,
  },
  accountHint: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  section: {
    gap: spacing.xxs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.base,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.lg,
  },
  themeBlock: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  themeLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
