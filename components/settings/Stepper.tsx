import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { radii, spacing, touchTarget } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

interface StepperProps {
  onDecrement: () => void;
  onIncrement: () => void;
  disabledDecrement?: boolean;
  disabledIncrement?: boolean;
  /** Accessible name for the value being adjusted, e.g. "Arabic text size". */
  label: string;
}

/**
 * Minimal −/+ stepper used by Reading Settings for the Arabic/translation
 * font-size controls.
 */
export function Stepper({ onDecrement, onIncrement, disabledDecrement, disabledIncrement, label }: StepperProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onDecrement}
        disabled={disabledDecrement}
        accessibilityRole="button"
        accessibilityLabel={`Decrease ${label}`}
        hitSlop={4}
        style={({ pressed }) => [
          styles.btn,
          { backgroundColor: colors.cardMuted, opacity: disabledDecrement ? 0.4 : pressed ? 0.7 : 1 },
        ]}
      >
        <Ionicons name="remove" size={18} color={colors.textPrimary} />
      </Pressable>
      <Pressable
        onPress={onIncrement}
        disabled={disabledIncrement}
        accessibilityRole="button"
        accessibilityLabel={`Increase ${label}`}
        hitSlop={4}
        style={({ pressed }) => [
          styles.btn,
          { backgroundColor: colors.cardMuted, opacity: disabledIncrement ? 0.4 : pressed ? 0.7 : 1 },
        ]}
      >
        <Ionicons name="add" size={18} color={colors.textPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  btn: {
    width: touchTarget.min,
    height: touchTarget.min,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
