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
      'This is placeholder Privacy Policy content, provided for development purposes only. It must be ' +
      'replaced with your organization’s reviewed, legally-approved privacy policy before this app is ' +
      'released publicly.',
  },
  {
    heading: '2. Information We Collect',
    body:
      'A production policy should describe, in specific terms, exactly what data is collected (for example: ' +
      'reading progress, bookmarks, and preferences stored on-device or in an account) and what, if anything, ' +
      'is transmitted to a server. This placeholder does not make any specific claims about data collection.',
  },
  {
    heading: '3. How Information Is Used',
    body:
      'A production policy should explain the specific purposes data is used for, such as syncing reading ' +
      'progress across devices or sending reminder notifications. Replace this section with accurate, ' +
      'reviewed detail before release.',
  },
  {
    heading: '4. Data Storage & Retention',
    body:
      'A production policy should state exactly where data is stored, for how long, and how a user can ' +
      'request deletion. No specific retention period or storage location is claimed in this placeholder.',
  },
  {
    heading: '5. Third Parties',
    body:
      'If the app integrates third-party services (such as a Quran content API, analytics, or crash ' +
      'reporting), each should be listed here along with a link to that provider’s own policy.',
  },
  {
    heading: '6. Your Rights',
    body:
      'A production policy should describe applicable user rights (such as access, correction, and deletion ' +
      'requests) consistent with the regulations that apply to your users’ jurisdictions.',
  },
  {
    heading: '7. Contact',
    body:
      'A production policy should provide a real contact method for privacy questions. This placeholder does ' +
      'not include one.',
  },
];

export default function PrivacyPolicyScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="Privacy Policy" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.noticeCard}>
          <Text style={[styles.noticeText, { color: colors.textPrimary }]}>
            Template content — pending legal review. This screen does not yet reflect a finalized privacy
            policy. Do not rely on it as a legal document.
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
