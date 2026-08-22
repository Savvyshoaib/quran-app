import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import type { SurahMeta } from '../../services/quran/types';
import { GlowPulse } from '../ui/GlowPulse';

interface SurahListItemProps {
  surah: SurahMeta;
  onPress: () => void;
  isPlaying?: boolean;
}

export function SurahListItem({ surah, onPress, isPlaying }: SurahListItemProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Surah ${surah.number}, ${surah.nameTransliteration}, ${surah.ayahCount} ayahs`}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      <GlowPulse active={Boolean(isPlaying)} color={colors.primary} radius={10} haloInset={6}>
        <View style={[styles.numberBadge, { backgroundColor: isPlaying ? colors.primaryMuted : colors.cardMuted }]}>
          <Text style={[styles.numberText, { color: colors.primary }]}>
            {String(surah.number).padStart(2, '0')}
          </Text>
        </View>
      </GlowPulse>

      <View style={styles.textWrap}>
        <Text style={[styles.name, { color: colors.textPrimary }]}>{surah.nameTransliteration}</Text>
        <View style={styles.metaRow}>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {surah.revelationType} · {surah.ayahCount} Ayahs
          </Text>
        </View>
      </View>

      <Text style={[styles.arabicName, { color: colors.textPrimary }]}>{surah.nameArabic}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  numberBadge: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.sm,
  },
  textWrap: {
    flex: 1,
  },
  name: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.base,
  },
  metaRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  meta: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
  },
  arabicName: {
    fontFamily: fontFamily.arabicRegular,
    fontSize: fontSize.xl,
  },
});
