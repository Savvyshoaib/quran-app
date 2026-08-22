import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message }: LoadingStateProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <ActivityIndicator color={colors.primary} size="large" />
      {message ? <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
  },
  message: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    marginTop: spacing.sm,
  },
});
