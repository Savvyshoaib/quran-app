import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../components/ui/Card';
import { Divider } from '../components/ui/Divider';
import { Header } from '../components/ui/Header';
import { fontFamily, fontSize, spacing, touchTarget } from '../constants';
import { useTheme } from '../hooks/useTheme';
import { usePrefsStore, type TranslationLanguage } from '../store/prefsStore';

interface TranslationOption {
  id: TranslationLanguage;
  label: string;
  description: string;
}

const TRANSLATIONS: TranslationOption[] = [
  {
    id: 'en-sahih',
    label: 'Sahih International (English)',
    description: 'Clear modern English translation',
  },
  {
    id: 'ur-jalandhry',
    label: 'Fateh Muhammad Jalandhry (Urdu)',
    description: 'اردو ترجمہ — جالندھری',
  },
  {
    id: 'en-ur',
    label: 'English + Urdu',
    description: 'Show both translations under each Ayah',
  },
];

function TranslationRow({
  option,
  selected,
  onPress,
}: {
  option: TranslationOption;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={option.label}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={styles.textWrap}>
        <Text style={[styles.label, { color: colors.textPrimary }]}>{option.label}</Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>{option.description}</Text>
      </View>
      {selected ? (
        <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
      ) : (
        <View style={styles.checkPlaceholder} />
      )}
    </Pressable>
  );
}

export default function TranslationSelectionScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const translationLanguage = usePrefsStore((s) => s.translationLanguage);
  const setTranslationLanguage = usePrefsStore((s) => s.setTranslationLanguage);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="Translation" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.card}>
          {TRANSLATIONS.map((option, index) => (
            <React.Fragment key={option.id}>
              {index > 0 ? <Divider /> : null}
              <TranslationRow
                option={option}
                selected={translationLanguage === option.id}
                onPress={() => setTranslationLanguage(option.id)}
              />
            </React.Fragment>
          ))}
        </Card>

        <Text style={[styles.note, { color: colors.textSecondary }]}>
          You can also switch English / Urdu / Both from the Surah reading screen. Recitation is always
          in Arabic.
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
  description: {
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
