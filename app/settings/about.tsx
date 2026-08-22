import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../../components/ui/Card';
import { Divider } from '../../components/ui/Divider';
import { Header } from '../../components/ui/Header';
import { SettingsRow } from '../../components/ui/SettingsRow';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

export default function AboutScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="About" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <Ionicons name="book" size={32} color={colors.textOnDark} />
          </View>
          <Text style={[styles.appName, { color: colors.textPrimary }]}>Deen Quran</Text>
          <Text style={[styles.version, { color: colors.textSecondary }]}>Version {appVersion}</Text>
        </View>

        <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
          Deen Quran is a companion app for reading, listening to, and reflecting on the Holy Quran — with
          adjustable reading views, audio recitation, bookmarks, and daily reading tools.
        </Text>

        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Data Sources</Text>
        <Card style={styles.card}>
          <Text style={[styles.paragraph, { color: colors.textSecondary, marginTop: 0 }]}>
            Quran text, translations, and audio recitations are sourced from verified providers. As this app
            continues development, source attribution for each dataset (text, translation, and audio) will be
            documented in detail here.
          </Text>
        </Card>

        <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Contact</Text>
        <Card style={styles.card}>
          <SettingsRow icon="mail-outline" label="Contact Support" description="Placeholder — not yet wired up" />
          <Divider style={{ marginLeft: 0 }} />
          <SettingsRow icon="star-outline" label="Rate the App" description="Placeholder — not yet wired up" />
        </Card>

        <Text style={[styles.footer, { color: colors.textTertiary }]}>
          Built with care for the Ummah. All content is presented for educational and devotional purposes.
        </Text>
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
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radii.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  appName: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.xl,
  },
  version: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    marginTop: spacing.xxs,
  },
  paragraph: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    lineHeight: fontSize.sm * 1.6,
    marginTop: spacing.md,
  },
  sectionLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.xl,
    marginBottom: spacing.xs,
  },
  card: {
    gap: 0,
  },
  footer: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    lineHeight: fontSize.xs * 1.6,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
