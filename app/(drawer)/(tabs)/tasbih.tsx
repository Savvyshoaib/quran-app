import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '../../../components/ui/Header';
import { fontFamily, fontSize, radii, spacing } from '../../../constants';
import { useDrawerNavigation } from '../../../hooks/useDrawerNavigation';
import { useHaptics } from '../../../hooks/useHaptics';
import { useTheme } from '../../../hooks/useTheme';
import { useTasbihStore } from '../../../store/tasbihStore';

const DHIKR_OPTIONS = ['SubhanAllah', 'Alhamdulillah', 'Allahu Akbar', 'Astaghfirullah'];
const TARGET_OPTIONS = [33, 99, 100, 1000];

export default function TasbihScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const navigation = useDrawerNavigation();
  const insets = useSafeAreaInsets();
  const { light, success } = useHaptics();

  const { count, target, dhikr, increment, reset, setTarget, setDhikr } = useTasbihStore();

  const handleIncrement = () => {
    const next = count + 1;
    if (next >= target && count < target) {
      success();
    } else {
      light();
    }
    increment();
  };

  const progress = target > 0 ? Math.min(count / target, 1) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <Header title="Tasbih" onMenuPress={() => navigation.openDrawer()} onSearchPress={() => router.push('/search')} />

      <View style={styles.body}>
        <View style={styles.dhikrRow}>
          {DHIKR_OPTIONS.map((option) => (
            <Pressable
              key={option}
              onPress={() => setDhikr(option)}
              style={[
                styles.dhikrChip,
                { backgroundColor: option === dhikr ? colors.primary : colors.cardMuted },
              ]}
            >
              <Text style={[styles.dhikrChipText, { color: option === dhikr ? colors.textOnDark : colors.textPrimary }]}>
                {option}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={handleIncrement}
          accessibilityRole="button"
          accessibilityLabel={`Tap to count. Current count ${count} of ${target}`}
          style={[styles.ring, { borderColor: colors.primaryMuted }]}
        >
          <View
            style={[
              styles.ringFill,
              {
                borderColor: colors.primary,
                transform: [{ rotate: `${progress * 360}deg` }],
              },
            ]}
          />
          <Text style={[styles.count, { color: colors.textPrimary }]}>{count}</Text>
          <Text style={[styles.target, { color: colors.textSecondary }]}>of {target}</Text>
          <Text style={[styles.tapHint, { color: colors.textTertiary }]}>Tap to count</Text>
        </Pressable>

        <View style={styles.targetRow}>
          {TARGET_OPTIONS.map((option) => (
            <Pressable
              key={option}
              onPress={() => setTarget(option)}
              style={[
                styles.targetChip,
                { borderColor: option === target ? colors.primary : colors.border },
              ]}
            >
              <Text style={[styles.targetChipText, { color: option === target ? colors.primary : colors.textSecondary }]}>
                {option}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable onPress={reset} style={styles.resetButton} accessibilityLabel="Reset counter">
          <Ionicons name="refresh" size={16} color={colors.textSecondary} />
          <Text style={[styles.resetText, { color: colors.textSecondary }]}>Reset</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  dhikrRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    justifyContent: 'center',
    marginBottom: spacing.xxl,
  },
  dhikrChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
  },
  dhikrChipText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.xs,
  },
  ring: {
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
  },
  ringFill: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 10,
    borderColor: 'transparent',
  },
  count: {
    fontFamily: fontFamily.headingBold,
    fontSize: 56,
  },
  target: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
  },
  tapHint: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },
  targetRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  targetChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  targetChipText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    padding: spacing.sm,
  },
  resetText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
  },
});
