import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fontFamily, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

const BISMILLAH = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';

/** Surah 9 (At-Tawbah) conventionally omits the Bismillah. */
export function shouldShowBismillah(surahNumber: number): boolean {
  return surahNumber !== 9;
}

export function BismillahHeader() {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <Text
        style={[styles.text, { color: colors.textPrimary }]}
        accessibilityLabel="Bismillah: In the name of Allah, the Entirely Merciful, the Especially Merciful"
      >
        {BISMILLAH}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  text: {
    fontFamily: fontFamily.arabicBold,
    fontSize: 30,
    writingDirection: 'rtl',
  },
});
