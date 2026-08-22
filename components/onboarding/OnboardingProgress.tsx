import React from 'react';
import { StyleSheet, View } from 'react-native';
import { radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

interface OnboardingProgressProps {
  step: number;
  total: number;
}

/** Small dot-row progress indicator shared across onboarding screens. */
export function OnboardingProgress({ step, total }: OnboardingProgressProps) {
  const { colors } = useTheme();

  return (
    <View
      style={styles.row}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${step} of ${total}`}
      accessibilityValue={{ min: 1, max: total, now: step }}
    >
      {Array.from({ length: total }).map((_, index) => {
        const active = index === step - 1;
        return (
          <View
            key={index}
            style={[
              styles.dot,
              {
                backgroundColor: active ? colors.primary : colors.cardMuted,
                width: active ? 20 : 8,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  dot: {
    height: 8,
    borderRadius: radii.pill,
  },
});
