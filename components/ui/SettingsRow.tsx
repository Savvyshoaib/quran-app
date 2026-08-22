import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { fontFamily, fontSize, spacing, touchTarget } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

interface SettingsRowProps {
  icon?: keyof typeof Ionicons.glyphMap;
  label: string;
  description?: string;
  value?: string;
  toggleValue?: boolean;
  onToggle?: (v: boolean) => void;
  onPress?: () => void;
  showChevron?: boolean;
}

export function SettingsRow({
  icon,
  label,
  description,
  value,
  toggleValue,
  onToggle,
  onPress,
  showChevron,
}: SettingsRowProps) {
  const { colors } = useTheme();
  const isToggle = typeof toggleValue === 'boolean';

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress && !isToggle}
      accessibilityRole={isToggle ? 'switch' : 'button'}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, { opacity: pressed && onPress ? 0.7 : 1 }]}
    >
      {icon ? (
        <View style={[styles.iconWrap, { backgroundColor: colors.cardMuted }]}>
          <Ionicons name={icon} size={18} color={colors.primary} />
        </View>
      ) : null}
      <View style={styles.textWrap}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
        {description ? (
          <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
        ) : null}
      </View>
      {isToggle ? (
        <Switch
          value={toggleValue}
          onValueChange={onToggle}
          trackColor={{ false: colors.cardMuted, true: colors.primaryMuted }}
          thumbColor={toggleValue ? colors.primary : '#FFFFFF'}
        />
      ) : value ? (
        <Text style={[styles.value, { color: colors.textSecondary }]}>{value}</Text>
      ) : null}
      {showChevron ? <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touchTarget.min,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  label: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.base,
  },
  description: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  value: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
  },
});
