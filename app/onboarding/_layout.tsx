import { Stack } from 'expo-router';
import React from 'react';
import { useTheme } from '../../hooks/useTheme';

export default function OnboardingLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'fade',
        animationDuration: 220,
      }}
    />
  );
}
