import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../../components/ui/Card';
import { Header } from '../../components/ui/Header';
import { fontFamily, fontSize, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

const SECTIONS: { heading: string; body: string }[] = [
  {
    heading: '1. Overview',
    body:
      'This is placeholder Terms of Service content, provided for development purposes only. It must be ' +
      'replaced with your organization’s reviewed, legally-approved terms before this app is released ' +
      'publicly.',
  },
  {
    heading: '2. Use of the App',
    body:
      'A production terms document should describe permitted and prohibited uses of the app, age ' +
      'requirements, and any account or registration rules that apply.',
  },
  {
    heading: '3. Content',
    body:
      'Quran text, translations, and audio recitations displayed in this app are sourced from verified ' +
      'providers and are intended for personal, devotional, and educational use. A production terms document ' +
      'should state the specific licensing terms that apply to each content source.',
  },
  {
    heading: '4. Disclaimer',
    body:
      'This app is a reading and study companion. It is not a substitute for guidance from qualified Islamic ' +
      'scholars, and users should consult knowledgeable scholars for religious rulings.',
  },
  {
    heading: '5. Limitation of Liability',
    body:
      'A production terms document should include a reviewed limitation-of-liability clause appropriate to ' +
      'your jurisdiction. No specific liability terms are claimed in this placeholder.',
  },
  {
    heading: '6. Changes to These Terms',
    body:
      'A production terms document should describe how and when these terms may be updated, and how users ' +
      'will be notified of material changes.',
  },
  {
    heading: '7. Contact',
    body:
      'A production terms document should provide a real contact method for questions about these terms. ' +
      'This placeholder does not include one.',
  },
];

export default function TermsOfServiceScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="Terms of Service" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.noticeCard}>
          <Text style={[styles.noticeText, { color: colors.textPrimary }]}>
            Template content — pending legal review. This screen does not yet reflect finalized terms of
            service. Do not rely on it as a legal document.
          </Text>
        </Card>

        {SECTIONS.map((section) => (
          <View key={section.heading} style={styles.section}>
            <Text style={[styles.heading, { color: colors.textPrimary }]}>{section.heading}</Text>
            <Text style={[styles.body, { color: colors.textSecondary }]}>{section.body}</Text>
          </View>
        ))}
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
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  noticeCard: {
    marginBottom: spacing.lg,
  },
  noticeText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
    lineHeight: fontSize.sm * 1.5,
  },
  section: {
    marginBottom: spacing.lg,
  },
  heading: {
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.md,
    marginBottom: spacing.xs,
  },
  body: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    lineHeight: fontSize.sm * 1.6,
  },
});
