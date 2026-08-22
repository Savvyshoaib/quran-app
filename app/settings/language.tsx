import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../../components/ui/Card';
import { Divider } from '../../components/ui/Divider';
import { Header } from '../../components/ui/Header';
import { fontFamily, fontSize, spacing, touchTarget } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { usePrefsStore, type AppLanguage } from '../../store/prefsStore';

const LANGUAGES: { code: AppLanguage; label: string; nativeLabel: string }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية' },
];

function LanguageOption({
  label,
  nativeLabel,
  selected,
  onPress,
}: {
  label: string;
  nativeLabel: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={styles.textWrap}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>{label}</Text>
        <Text style={[styles.native, { color: colors.textSecondary }]}>{nativeLabel}</Text>
      </View>
      {selected ? (
        <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
      ) : (
        <View style={styles.checkPlaceholder} />
      )}
    </Pressable>
  );
}

export default function LanguageSelectionScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const appLanguage = usePrefsStore((s) => s.appLanguage);
  const setAppLanguage = usePrefsStore((s) => s.setAppLanguage);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="Language" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.card}>
          {LANGUAGES.map((lang, index) => (
            <React.Fragment key={lang.code}>
              {index > 0 ? <Divider /> : null}
              <LanguageOption
                label={lang.label}
                nativeLabel={lang.nativeLabel}
                selected={appLanguage === lang.code}
                onPress={() => setAppLanguage(lang.code)}
              />
            </React.Fragment>
          ))}
        </Card>

        <Text style={[styles.note, { color: colors.textSecondary }]}>
          Urdu and Arabic interface translations are architecturally supported but not yet fully localized in
          this Phase 1 build. The app will continue to display English UI text for those languages until full
          localization is completed.
        </Text>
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
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  card: {
    gap: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touchTarget.min,
    paddingVertical: spacing.sm,
  },
  textWrap: {
    flex: 1,
  },
  label: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.base,
  },
  native: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  checkPlaceholder: {
    width: 22,
    height: 22,
  },
  note: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    lineHeight: fontSize.xs * 1.6,
    marginTop: spacing.lg,
  },
});
