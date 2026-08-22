import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { lineHeight as lineHeightTokens } from '../../constants/typography';
import { useTheme } from '../../hooks/useTheme';
import { ayahEnglish, ayahUrdu } from '../../services/quran/translations';
import type { Ayah, Word } from '../../services/quran/types';
import type { LineSpacing, QuranViewMode, TranslationLanguage } from '../../store/prefsStore';
import { WordPopover } from './WordPopover';

interface AyahCardProps {
  ayah: Ayah;
  arabicFontSize: number;
  translationFontSize: number;
  lineSpacing: LineSpacing;
  viewMode: QuranViewMode;
  isBookmarked?: boolean;
  isPlaying?: boolean;
  /** True while this ayah is the one currently playing (translation-sync). */
  highlighted?: boolean;
  translationLanguage?: TranslationLanguage;
  onPlay?: () => void;
  onBookmark?: () => void;
  onShare?: () => void;
  onTafsir?: () => void;
  onMore?: () => void;
}

const lineSpacingMap: Record<LineSpacing, number> = {
  compact: lineHeightTokens.normal,
  normal: lineHeightTokens.relaxed,
  relaxed: lineHeightTokens.loose,
};

/** hex (#rrggbb) -> rgba(...) string, for tinting the primary color at low opacity. */
function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function AyahCard({
  ayah,
  arabicFontSize,
  translationFontSize,
  lineSpacing,
  viewMode,
  isBookmarked,
  isPlaying,
  highlighted,
  translationLanguage = 'en-sahih',
  onPlay,
  onBookmark,
  onShare,
  onTafsir,
  onMore,
}: AyahCardProps) {
  const { colors } = useTheme();
  const arabicLineHeight = arabicFontSize * lineSpacingMap[lineSpacing];
  const translationLineHeight = translationFontSize * lineSpacingMap.normal;

  const [activeWord, setActiveWord] = useState<Word | null>(null);
  const [wordPopoverVisible, setWordPopoverVisible] = useState(false);

  const openWord = (word: Word) => {
    setActiveWord(word);
    setWordPopoverVisible(true);
  };

  const hasWords = Boolean(ayah.words && ayah.words.length > 0);

  // Gentle glow pulse while this ayah is the one currently playing.
  const glow = useSharedValue(0);
  useEffect(() => {
    if (highlighted) {
      glow.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.ease) }), -1, true);
    } else {
      glow.value = withTiming(0, { duration: 250 });
    }
  }, [highlighted, glow]);

  // Color strings must be built on the JS thread — Reanimated worklets
  // cannot call regular JS helpers like hexToRgba (SDK 57 / Worklets).
  const glowBackground = hexToRgba(colors.primary, 0.16);
  const glowStyle = useAnimatedStyle(() => ({
    backgroundColor: glowBackground,
    shadowOpacity: 0.22 + glow.value * 0.28,
    transform: [{ scale: 1 + glow.value * 0.008 }],
  }));

  return (
    <Animated.View
      style={[
        styles.container,
        highlighted
          ? [
              styles.highlighted,
              { borderLeftColor: colors.primary, shadowColor: colors.primary },
              glowStyle,
            ]
          : null,
      ]}
    >
      <View style={styles.headerRow}>
        <View style={[styles.badge, { backgroundColor: colors.cardMuted }]}>
          <Text style={[styles.badgeText, { color: colors.primary }]}>
            {ayah.surahNumber}:{ayah.ayahNumber}
          </Text>
        </View>
        <Pressable onPress={onMore} hitSlop={8} accessibilityLabel="More actions">
          <Ionicons name="ellipsis-horizontal" size={20} color={colors.textTertiary} />
        </Pressable>
      </View>

      {viewMode !== 'translation-only' ? (
        hasWords ? (
          // Word-by-word mode: each word is its own nested, tappable Text
          // span (RN Text supports nested Text children with their own
          // onPress) so a reader can tap any single word for its
          // transliteration/translation without switching layouts.
          <Text
            style={[
              styles.arabic,
              {
                color: colors.textPrimary,
                fontSize: arabicFontSize,
                lineHeight: arabicLineHeight,
              },
            ]}
            accessibilityLabel={`Arabic verse ${ayah.surahNumber}:${ayah.ayahNumber}, word by word — tap a word for details`}
          >
            {ayah.words!.map((word, index) => (
              <Text
                key={`${word.position}-${index}`}
                onPress={() => openWord(word)}
                suppressHighlighting
                accessibilityRole="button"
                accessibilityLabel={`Word: ${word.transliteration ?? word.textUthmani}`}
              >
                {word.textUthmani}
                {index < ayah.words!.length - 1 ? ' ' : ''}
              </Text>
            ))}
          </Text>
        ) : (
          <Text
            style={[
              styles.arabic,
              {
                color: colors.textPrimary,
                fontSize: arabicFontSize,
                lineHeight: arabicLineHeight,
              },
            ]}
            accessibilityLabel={`Arabic verse ${ayah.surahNumber}:${ayah.ayahNumber}`}
          >
            {ayah.arabic}
          </Text>
        )
      ) : null}

      {viewMode !== 'arabic-only' ? (
        <>
          {translationLanguage !== 'ur-jalandhry' && ayahEnglish(ayah) ? (
            <Text
              style={[
                styles.translation,
                {
                  color: colors.textSecondary,
                  fontSize: translationFontSize,
                  lineHeight: translationLineHeight,
                },
              ]}
            >
              {ayahEnglish(ayah)}
            </Text>
          ) : null}
          {translationLanguage !== 'en-sahih' && ayahUrdu(ayah) ? (
            <Text
              style={[
                styles.translation,
                styles.translationUr,
                {
                  color: colors.textSecondary,
                  fontSize: translationFontSize,
                  lineHeight: translationLineHeight,
                },
              ]}
            >
              {ayahUrdu(ayah)}
            </Text>
          ) : null}
        </>
      ) : null}

      <View style={styles.actionsRow}>
        <Pressable onPress={onPlay} hitSlop={8} style={styles.actionButton} accessibilityLabel="Play ayah">
          <Ionicons
            name={isPlaying ? 'pause-circle' : 'play-circle-outline'}
            size={22}
            color={isPlaying ? colors.primary : colors.textSecondary}
          />
        </Pressable>
        <Pressable onPress={onBookmark} hitSlop={8} style={styles.actionButton} accessibilityLabel="Bookmark ayah">
          <Ionicons
            name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
            size={19}
            color={isBookmarked ? colors.primary : colors.textSecondary}
          />
        </Pressable>
        <Pressable onPress={onShare} hitSlop={8} style={styles.actionButton} accessibilityLabel="Share ayah">
          <Ionicons name="share-outline" size={19} color={colors.textSecondary} />
        </Pressable>
        {onTafsir ? (
          <Pressable onPress={onTafsir} hitSlop={8} style={styles.actionButton} accessibilityLabel="Read tafsir">
            <Ionicons name="reader-outline" size={19} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      <WordPopover
        word={activeWord}
        visible={wordPopoverVisible}
        onClose={() => setWordPopoverVisible(false)}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.lg,
  },
  highlighted: {
    borderLeftWidth: 3,
    borderRadius: radii.sm,
    paddingLeft: spacing.md - 3,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 18,
    elevation: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  badgeText: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.xs,
  },
  arabic: {
    fontFamily: fontFamily.arabicRegular,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginBottom: spacing.md,
  },
  translation: {
    fontFamily: fontFamily.body,
    marginBottom: spacing.sm,
  },
  translationUr: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    padding: 2,
  },
});
