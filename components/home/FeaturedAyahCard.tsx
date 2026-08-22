import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { ayahEnglish, ayahUrdu } from '../../services/quran/translations';
import type { Ayah } from '../../services/quran/types';
import { usePrefsStore } from '../../store/prefsStore';
import { Card } from '../ui/Card';

interface FeaturedAyahCardProps {
  ayah: Ayah;
  surahName: string;
  isBookmarked?: boolean;
  onBookmark?: () => void;
  onShare?: () => void;
  onCopy?: () => void;
  onPlay?: () => void;
}

export function FeaturedAyahCard({
  ayah,
  surahName,
  isBookmarked,
  onBookmark,
  onShare,
  onCopy,
  onPlay,
}: FeaturedAyahCardProps) {
  const { colors } = useTheme();
  const translationLanguage = usePrefsStore((s) => s.translationLanguage);
  const english = ayahEnglish(ayah);
  const urdu = ayahUrdu(ayah);

  return (
    <Card>
      <Text style={[styles.source, { color: colors.textSecondary }]}>
        {surahName} · {ayah.ayahNumber}
      </Text>
      <Text style={[styles.arabic, { color: colors.textPrimary }]}>{ayah.arabic}</Text>
      {translationLanguage !== 'ur-jalandhry' && english ? (
        <Text style={[styles.translation, { color: colors.textSecondary }]}>{english}</Text>
      ) : null}
      {translationLanguage !== 'en-sahih' && urdu ? (
        <Text style={[styles.translation, styles.translationUr, { color: colors.textSecondary }]}>{urdu}</Text>
      ) : null}

      <View style={styles.actions}>
        <Pressable onPress={onPlay} hitSlop={8} accessibilityLabel="Play ayah">
          <Ionicons name="play-circle-outline" size={22} color={colors.textSecondary} />
        </Pressable>
        <Pressable onPress={onBookmark} hitSlop={8} accessibilityLabel="Bookmark ayah">
          <Ionicons name={isBookmarked ? 'bookmark' : 'bookmark-outline'} size={20} color={isBookmarked ? colors.primary : colors.textSecondary} />
        </Pressable>
        <Pressable onPress={onCopy} hitSlop={8} accessibilityLabel="Copy ayah">
          <Ionicons name="copy-outline" size={20} color={colors.textSecondary} />
        </Pressable>
        <Pressable onPress={onShare} hitSlop={8} accessibilityLabel="Share ayah">
          <Ionicons name="share-outline" size={20} color={colors.textSecondary} />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  source: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.xs,
    marginBottom: spacing.md,
  },
  arabic: {
    fontFamily: fontFamily.arabicRegular,
    fontSize: 24,
    textAlign: 'right',
    writingDirection: 'rtl',
    lineHeight: 40,
    marginBottom: spacing.md,
  },
  translation: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    lineHeight: fontSize.sm * 1.5,
    marginBottom: spacing.sm,
  },
  translationUr: {
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: spacing.lg,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
});
