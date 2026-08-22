import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { Card } from '../ui/Card';

interface AiAnswerCardProps {
  answer: string;
  disclaimer: string;
}

/**
 * Renders an AI-generated answer. Per the product's content-safety rule, AI
 * output must never be visually or structurally confused with real Quran
 * text, translation, or Tafsir — so this always carries a persistent "AI"
 * badge, a distinct muted/gold tint (not the primary amber used for real
 * Quran content actions), and an explicit disclaimer in small muted type.
 *
 * Not yet reachable in the running app (askAboutAyah().available is always
 * false today), but kept ready for when a provider is connected.
 */
export function AiAnswerCard({ answer, disclaimer }: AiAnswerCardProps) {
  const { colors } = useTheme();

  return (
    <Card style={[styles.card, { backgroundColor: colors.cardMuted, borderColor: colors.accentGold }]}>
      <View style={styles.badgeRow} accessibilityRole="text" accessibilityLabel="AI-generated content">
        <View style={[styles.badge, { backgroundColor: colors.accentGold }]}>
          <Ionicons name="sparkles" size={12} color={colors.textOnAccent} />
          <Text style={[styles.badgeLabel, { color: colors.textOnAccent }]}>AI</Text>
        </View>
        <Text style={[styles.badgeCaption, { color: colors.textSecondary }]}>Generated answer, not Tafsir</Text>
      </View>

      <Text style={[styles.answerText, { color: colors.textPrimary }]}>{answer}</Text>

      <View style={[styles.disclaimerDivider, { backgroundColor: colors.divider }]} />
      <Text style={[styles.disclaimerText, { color: colors.textTertiary }]}>{disclaimer}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  badgeLabel: {
    fontFamily: fontFamily.bodyBold,
    fontSize: fontSize.xs,
    letterSpacing: 0.5,
  },
  badgeCaption: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.xs,
    flexShrink: 1,
  },
  answerText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
    lineHeight: fontSize.base * 1.6,
  },
  disclaimerDivider: {
    height: StyleSheet.hairlineWidth,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  disclaimerText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    lineHeight: fontSize.xs * 1.5,
  },
});
