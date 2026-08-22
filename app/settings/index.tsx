import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../../components/ui/Card';
import { Divider } from '../../components/ui/Divider';
import { Header } from '../../components/ui/Header';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { SettingsRow } from '../../components/ui/SettingsRow';
import { fontFamily, fontSize, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { getReciter } from '../../services/audio/reciters';
import { usePrefsStore, type AppLanguage, type RepeatMode } from '../../store/prefsStore';
import { useThemeStore, type ThemePreference } from '../../store/themeStore';
import { useAuthStore } from '../../store/authStore';

const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  en: 'English',
  ur: 'Urdu',
  ar: 'Arabic',
};

const TRANSLATION_LABELS: Record<string, string> = {
  'en-sahih': 'Sahih International',
  'ur-jalandhry': 'Urdu — Jalandhry',
  'en-ur': 'English + Urdu',
};

const REPEAT_ORDER: RepeatMode[] = ['off', 'ayah', 'surah'];
const REPEAT_LABELS: Record<RepeatMode, string> = {
  off: 'Off',
  ayah: 'Ayah',
  surah: 'Surah',
};

function SectionLabel({ label }: { label: string }) {
  const { colors } = useTheme();
  return <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{label}</Text>;
}

export default function SettingsHubScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const reciterId = usePrefsStore((s) => s.reciterId);
  const autoPlayNext = usePrefsStore((s) => s.autoPlayNext);
  const setAutoPlayNext = usePrefsStore((s) => s.setAutoPlayNext);
  const repeatMode = usePrefsStore((s) => s.repeatMode);
  const setRepeatMode = usePrefsStore((s) => s.setRepeatMode);
  const audioQuality = usePrefsStore((s) => s.audioQuality);
  const setAudioQuality = usePrefsStore((s) => s.setAudioQuality);
  const appLanguage = usePrefsStore((s) => s.appLanguage);
  const translationLanguage = usePrefsStore((s) => s.translationLanguage);
  const dailyReminderEnabled = usePrefsStore((s) => s.dailyReminderEnabled);
  const setDailyReminderEnabled = usePrefsStore((s) => s.setDailyReminderEnabled);
  const readingReminderEnabled = usePrefsStore((s) => s.readingReminderEnabled);
  const setReadingReminderEnabled = usePrefsStore((s) => s.setReadingReminderEnabled);

  const themePreference = useThemeStore((s) => s.preference);
  const setThemePreference = useThemeStore((s) => s.setPreference);

  const authUser = useAuthStore((s) => s.user);

  const reciterName = getReciter(reciterId).name;
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  const cycleRepeat = () => {
    const nextIndex = (REPEAT_ORDER.indexOf(repeatMode) + 1) % REPEAT_ORDER.length;
    setRepeatMode(REPEAT_ORDER[nextIndex]);
  };

  const toggleAudioQuality = () => {
    setAudioQuality(audioQuality === 'standard' ? 'high' : 'standard');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="Settings" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SectionLabel label="Account" />
        <Card style={styles.card}>
          <SettingsRow
            icon="person-circle-outline"
            label="Account"
            value={authUser?.email ?? 'Not signed in'}
            showChevron
            onPress={() => router.push('/settings/account')}
          />
        </Card>

        <SectionLabel label="Reading" />
        <Card style={styles.card}>
          <SettingsRow
            icon="book-outline"
            label="Reading Settings"
            description="Font size, view mode, line spacing"
            showChevron
            onPress={() => router.push('/settings/reading')}
          />
        </Card>

        <SectionLabel label="Audio" />
        <Card style={styles.card}>
          <SettingsRow
            icon="mic-outline"
            label="Default Reciter"
            value={reciterName}
            showChevron
            onPress={() => router.push('/listen/reciter-selection')}
          />
          <Divider style={styles.rowDivider} />
          <SettingsRow
            icon="play-skip-forward-outline"
            label="Auto-play next Ayah"
            toggleValue={autoPlayNext}
            onToggle={setAutoPlayNext}
          />
          <Divider style={styles.rowDivider} />
          <SettingsRow
            icon="repeat-outline"
            label="Repeat"
            description="Tap to change"
            value={REPEAT_LABELS[repeatMode]}
            onPress={cycleRepeat}
          />
          <Divider style={styles.rowDivider} />
          <SettingsRow
            icon="musical-notes-outline"
            label="Audio Quality"
            description="Tap to change"
            value={audioQuality === 'standard' ? 'Standard' : 'High'}
            onPress={toggleAudioQuality}
          />
        </Card>

        <SectionLabel label="Appearance" />
        <Card style={styles.card}>
          <SettingsRow
            icon={themePreference === 'dark' ? 'moon' : themePreference === 'light' ? 'sunny' : 'phone-portrait-outline'}
            label="Theme"
            description="Light, dark, or match your device"
            value={themePreference === 'system' ? 'System' : themePreference === 'dark' ? 'Dark' : 'Light'}
            showChevron
            onPress={() => router.push('/settings/theme')}
          />
          <Divider style={styles.rowDivider} />
          <SegmentedControl<ThemePreference>
            segments={[
              { label: 'Light', value: 'light' },
              { label: 'Dark', value: 'dark' },
              { label: 'System', value: 'system' },
            ]}
            value={themePreference}
            onChange={setThemePreference}
          />
        </Card>

        <SectionLabel label="Language" />
        <Card style={styles.card}>
          <SettingsRow
            icon="language-outline"
            label="App Language"
            value={LANGUAGE_LABELS[appLanguage]}
            showChevron
            onPress={() => router.push('/settings/language')}
          />
          <Divider style={styles.rowDivider} />
          <SettingsRow
            icon="chatbox-ellipses-outline"
            label="Translation"
            value={TRANSLATION_LABELS[translationLanguage] ?? translationLanguage}
            showChevron
            onPress={() => router.push('/translation-selection')}
          />
        </Card>

        <SectionLabel label="Data" />
        <Card style={styles.card}>
          <SettingsRow
            icon="download-outline"
            label="Downloads"
            description="Manage offline audio"
            showChevron
            onPress={() => router.push('/settings/downloads')}
          />
        </Card>

        <SectionLabel label="Notifications" />
        <Card style={styles.card}>
          <SettingsRow
            icon="notifications-outline"
            label="Daily Quran reminder"
            toggleValue={dailyReminderEnabled}
            onToggle={setDailyReminderEnabled}
          />
          <Divider style={styles.rowDivider} />
          <SettingsRow
            icon="alarm-outline"
            label="Reading reminder"
            toggleValue={readingReminderEnabled}
            onToggle={setReadingReminderEnabled}
          />
        </Card>

        <SectionLabel label="About" />
        <Card style={styles.card}>
          <SettingsRow
            icon="information-circle-outline"
            label="About"
            showChevron
            onPress={() => router.push('/settings/about')}
          />
          <Divider style={styles.rowDivider} />
          <SettingsRow
            icon="shield-checkmark-outline"
            label="Privacy Policy"
            showChevron
            onPress={() => router.push('/settings/privacy')}
          />
          <Divider style={styles.rowDivider} />
          <SettingsRow
            icon="document-text-outline"
            label="Terms of Service"
            showChevron
            onPress={() => router.push('/settings/terms')}
          />
          <Divider style={styles.rowDivider} />
          <SettingsRow icon="phone-portrait-outline" label="App Version" value={appVersion} />
        </Card>

        <View style={{ height: insets.bottom }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  sectionLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  card: {
    gap: 0,
  },
  rowDivider: {
    marginLeft: 0,
  },
});
