import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import type { JuzMeta } from '../../services/quran/types';

interface JuzListItemProps {
  juz: JuzMeta;
  onPress: () => void;
}

export function JuzListItem({ juz, onPress }: JuzListItemProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Juz ${juz.number}, starts at ${juz.startSurahName}, ayah ${juz.startAyah}`}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={[styles.numberBadge, { backgroundColor: colors.cardMuted }]}>
        <Text style={[styles.numberText, { color: colors.primary }]}>{juz.number}</Text>
      </View>
      <View style={styles.textWrap}>
        <Text style={[styles.name, { color: colors.textPrimary }]}>Juz {juz.number}</Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          Starts {juz.startSurahName} · Ayah {juz.startAyah}
        </Text>
      </View>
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
  meta: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
});
