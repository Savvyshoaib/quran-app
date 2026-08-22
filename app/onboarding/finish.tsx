import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { OnboardingProgress } from '../../components/onboarding/OnboardingProgress';
import { Button } from '../../components/ui/Button';
import { fontFamily, fontSize, spacing } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';
import { usePrefsStore } from '../../store/prefsStore';

export default function FinishScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const iconStyle = useEntranceAnimation({ delay: 0, distance: 16 });
  const contentStyle = useEntranceAnimation({ delay: 120 });
  const footerStyle = useEntranceAnimation({ delay: 240 });

  const handleEnter = () => {
    usePrefsStore.getState().setOnboardingComplete(true);
    router.replace('/auth/welcome');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.topRow}>
        <OnboardingProgress step={7} total={7} />
      </View>

      <View style={styles.content}>
        <Animated.View style={[styles.iconWrap, { backgroundColor: colors.cardMuted }, iconStyle]}>
          <Ionicons name="checkmark" size={40} color={colors.primary} />
        </Animated.View>
        <Animated.View style={contentStyle}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>You're all set</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Your preferences are saved. You can revisit any of them from Settings whenever you like.
          </Text>
        </Animated.View>
      </View>

      <Animated.View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }, footerStyle]}>
        <Button
          label="Start Reading"
          size="lg"
          onPress={handleEnter}
          accessibilityLabel="Finish onboarding and continue"
          style={styles.button}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.xxl,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: fontSize.base * 1.5,
  },
  footer: {
    paddingHorizontal: spacing.xl,
  },
  button: {
    width: '100%',
  },
});
