import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import type { Reciter } from '../../services/audio/reciters';

interface ReciterRowProps {
  reciter: Reciter;
  selected: boolean;
  onPress: () => void;
  onPreview: () => void;
  isPreviewing?: boolean;
}

export function ReciterRow({ reciter, selected, onPress, onPreview, isPreviewing }: ReciterRowProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${reciter.name}, ${reciter.origin}${selected ? ', selected' : ''}`}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View
        style={[
          styles.check,
          { borderColor: selected ? colors.primary : colors.border, backgroundColor: selected ? colors.primary : 'transparent' },
        ]}
      >
        {selected ? <Ionicons name="checkmark" size={16} color={colors.textOnDark} /> : null}
      </View>

      <View style={styles.textWrap}>
        <Text style={[styles.name, { color: colors.textPrimary }]}>{reciter.name}</Text>
        <Text style={[styles.origin, { color: colors.textSecondary }]}>{reciter.origin}</Text>
      </View>

      <Pressable
        onPress={(e) => {
          e.stopPropagation();
          onPreview();
        }}
        hitSlop={8}
        style={[styles.previewButton, { backgroundColor: colors.cardMuted }]}
        accessibilityRole="button"
        accessibilityLabel={`Preview ${reciter.name}`}
      >
        <Ionicons name={isPreviewing ? 'pause' : 'play'} size={16} color={colors.primary} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    minHeight: touchTarget.min,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  name: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.base,
  },
  origin: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  previewButton: {
    width: touchTarget.min,
    height: touchTarget.min,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
