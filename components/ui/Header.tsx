import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, spacing, touchTarget } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

interface HeaderProps {
  title: string;
  onMenuPress?: () => void;
  onSearchPress?: () => void;
  showBack?: boolean;
  rightElement?: React.ReactNode;
}

export function Header({ title, onMenuPress, onSearchPress, showBack, rightElement }: HeaderProps) {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Pressable
        onPress={showBack ? () => router.back() : onMenuPress}
        style={styles.iconButton}
        accessibilityRole="button"
        accessibilityLabel={showBack ? 'Go back' : 'Open menu'}
        hitSlop={8}
      >
        <Ionicons
          name={showBack ? 'chevron-back' : 'menu'}
          size={24}
          color={colors.textPrimary}
        />
      </Pressable>

      <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
        {title}
      </Text>

      {rightElement ?? (
        <Pressable
          onPress={onSearchPress}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Search"
          hitSlop={8}
        >
          {onSearchPress ? <Ionicons name="search" size={22} color={colors.textPrimary} /> : <View style={styles.iconButton} />}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  iconButton: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.md,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
