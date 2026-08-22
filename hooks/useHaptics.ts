import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import { Platform } from 'react-native';

/** Tasteful, sparing haptic feedback (spec §35) — light taps only. */
export function useHaptics() {
  const light = useCallback(() => {
    if (Platform.OS === 'web') return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  const success = useCallback(() => {
    if (Platform.OS === 'web') return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const selection = useCallback(() => {
    if (Platform.OS === 'web') return;
    void Haptics.selectionAsync();
  }, []);

  return { light, success, selection };
}
