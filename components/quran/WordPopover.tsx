import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import type { Word } from '../../services/quran/types';

interface WordPopoverProps {
  word: Word | null;
  visible: boolean;
  onClose: () => void;
}

/**
 * Lightweight tap-to-dismiss bubble showing one word's transliteration and
 * English/Urdu translations. Deliberately a Modal-backed popup (not a full
 * bottom sheet) so it stays out of the way of reading.
 *
 * Font note: Urdu is rendered with the Arabic-script Amiri face already
 * bundled in the app (see app/_layout.tsx) rather than a dedicated Nastaliq
 * face — @expo-google-fonts/noto-nastaliq-urdu would read more naturally
 * for Urdu but was intentionally left out of this pass to avoid adding a
 * new dependency in an integration that can't be end-to-end tested yet.
 * Swap fontFamily below for it later if desired.
 */
export function WordPopover({ word, visible, onClose }: WordPopoverProps) {
  const { colors } = useTheme();
  if (!word) return null;

  const hasAnyTranslation = Boolean(word.translationEn || word.translationUr);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Dismiss word details">
        <Pressable
          style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}
          onPress={() => {}}
        >
          <Text style={[styles.arabic, { color: colors.textPrimary }]}>{word.textUthmani}</Text>

          {word.transliteration ? (
            <Text style={[styles.transliteration, { color: colors.textSecondary }]}>{word.transliteration}</Text>
          ) : null}

          {word.translationEn ? (
            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textTertiary }]}>EN</Text>
              <Text style={[styles.value, { color: colors.textPrimary }]}>{word.translationEn}</Text>
            </View>
          ) : null}

          {word.translationUr ? (
            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textTertiary }]}>UR</Text>
              <Text
                style={[styles.urduValue, { color: colors.textPrimary }]}
                accessibilityLabel={`Urdu translation: ${word.translationUr}`}
              >
                {word.translationUr}
              </Text>
            </View>
          ) : null}

          {!hasAnyTranslation ? (
            <Text style={[styles.empty, { color: colors.textTertiary }]}>
              Word translation not available yet.
            </Text>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    minWidth: 200,
    maxWidth: 280,
    borderRadius: radii.lg,
    padding: spacing.lg,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  arabic: {
    fontFamily: fontFamily.arabicBold,
    fontSize: 28,
    marginBottom: spacing.xxs,
  },
  transliteration: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
    fontStyle: 'italic',
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.xxs,
    alignSelf: 'stretch',
  },
  label: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.xs,
    width: 24,
  },
  value: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
  },
  urduValue: {
    flex: 1,
    fontFamily: fontFamily.arabicRegular,
    fontSize: fontSize.md,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  empty: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
