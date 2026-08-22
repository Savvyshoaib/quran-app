import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { OnboardingProgress } from '../../components/onboarding/OnboardingProgress';
import { Button } from '../../components/ui/Button';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';
import { DEFAULT_RECITER_ID, reciters, type Reciter } from '../../services/audio/reciters';
import { usePrefsStore } from '../../store/prefsStore';

export default function ReciterScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reciterId = usePrefsStore((s) => s.reciterId);
  const setReciterId = usePrefsStore((s) => s.setReciterId);
  const [selected, setSelected] = useState<string>(reciterId || DEFAULT_RECITER_ID);

  const headerStyle = useEntranceAnimation({ delay: 0 });

  const handleSkip = () => router.push('/onboarding/finish');

  const handleContinue = () => {
    setReciterId(selected);
    router.push('/onboarding/reading-prefs');
  };

  const renderItem = ({ item, index }: { item: Reciter; index: number }) => {
    const active = item.id === selected;
    return (
      <StaggeredItem index={index}>
        <Pressable
          onPress={() => setSelected(item.id)}
          accessibilityRole="radio"
          accessibilityState={{ selected: active }}
          accessibilityLabel={item.name}
          style={[
            styles.row,
            { backgroundColor: colors.card, borderColor: active ? colors.primary : colors.border },
          ]}
        >
          <View style={styles.rowText}>
            <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{item.name}</Text>
            <Text style={[styles.rowDesc, { color: colors.textSecondary }]}>{item.origin}</Text>
          </View>
          {active ? (
            <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
          ) : (
            <View style={[styles.radioEmpty, { borderColor: colors.border }]} />
          )}
        </Pressable>
      </StaggeredItem>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.topRow}>
        <OnboardingProgress step={4} total={7} />
        <Pressable onPress={handleSkip} hitSlop={8} accessibilityRole="button" accessibilityLabel="Skip onboarding">
          <Text style={[styles.skip, { color: colors.textSecondary }]}>Skip</Text>
        </Pressable>
      </View>

      <Animated.View style={[styles.headerBlock, headerStyle]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Pick a reciter</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Used for Ayah audio playback. You can change this anytime.
        </Text>
      </Animated.View>

      <FlatList
        data={reciters}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      />

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button label="Continue" size="lg" onPress={handleContinue} style={styles.button} />
      </View>
    </View>
  );
}

function StaggeredItem({ index, children }: { index: number; children: React.ReactNode }) {
  const style = useEntranceAnimation({ delay: 100 + index * 50 });
  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    minHeight: touchTarget.min,
  },
  skip: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.base,
  },
  headerBlock: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
  },
  title: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.xxl,
  },
  subtitle: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
    marginTop: spacing.xs,
  },
  list: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radii.lg,
    borderWidth: 1.5,
    paddingHorizontal: spacing.lg,
    minHeight: touchTarget.min + 12,
  },
  rowText: {
    flex: 1,
  },
  rowLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.md,
  },
  rowDesc: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  radioEmpty: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
  },
  footer: {
    paddingHorizontal: spacing.xl,
  },
  button: {
    width: '100%',
  },
});
