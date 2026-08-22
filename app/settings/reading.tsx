import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stepper } from '../../components/settings/Stepper';
import { Card } from '../../components/ui/Card';
import { Header } from '../../components/ui/Header';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { SettingsRow } from '../../components/ui/SettingsRow';
import { arabicFontScale, fontFamily, fontSize, spacing, translationFontScale } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { getReciter } from '../../services/audio/reciters';
import { usePrefsStore, type LineSpacing, type QuranViewMode } from '../../store/prefsStore';

function SectionLabel({ label }: { label: string }) {
  const { colors } = useTheme();
  return <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>{label}</Text>;
}

export default function ReadingSettingsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reciterId = usePrefsStore((s) => s.reciterId);

  const arabicScaleIndex = usePrefsStore((s) => s.arabicScaleIndex);
  const setArabicScaleIndex = usePrefsStore((s) => s.setArabicScaleIndex);
  const translationScaleIndex = usePrefsStore((s) => s.translationScaleIndex);
  const setTranslationScaleIndex = usePrefsStore((s) => s.setTranslationScaleIndex);
  const lineSpacing = usePrefsStore((s) => s.lineSpacing);
  const setLineSpacing = usePrefsStore((s) => s.setLineSpacing);
  const viewMode = usePrefsStore((s) => s.viewMode);
  const setViewMode = usePrefsStore((s) => s.setViewMode);
  const showTafsir = usePrefsStore((s) => s.showTafsir);
  const setShowTafsir = usePrefsStore((s) => s.setShowTafsir);

  const arabicPx = arabicFontScale[arabicScaleIndex] ?? arabicFontScale[2];
  const translationPx = translationFontScale[translationScaleIndex] ?? translationFontScale[1];

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="Reading" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SectionLabel label="Arabic Text Size" />
        <Card style={styles.card}>
          <View style={styles.stepperRow}>
            <Text style={[styles.stepperLabel, { color: colors.textPrimary }]}>Font Size</Text>
            <Stepper
              label="Arabic text size"
              onDecrement={() => setArabicScaleIndex(Math.max(0, arabicScaleIndex - 1))}
              onIncrement={() => setArabicScaleIndex(Math.min(arabicFontScale.length - 1, arabicScaleIndex + 1))}
              disabledDecrement={arabicScaleIndex <= 0}
              disabledIncrement={arabicScaleIndex >= arabicFontScale.length - 1}
            />
          </View>
          <View style={[styles.previewWrap, { borderTopColor: colors.divider }]}>
            <Text
              style={[
                styles.arabicPreview,
                { color: colors.textPrimary, fontSize: arabicPx },
              ]}
              accessibilityLabel={`Arabic text preview at ${arabicPx} pixels`}
            >
              بِسْمِ اللَّهِ
            </Text>
          </View>
        </Card>

        <SectionLabel label="Translation Text Size" />
        <Card style={styles.card}>
          <View style={styles.stepperRow}>
            <Text style={[styles.stepperLabel, { color: colors.textPrimary }]}>Font Size</Text>
            <Stepper
              label="Translation text size"
              onDecrement={() => setTranslationScaleIndex(Math.max(0, translationScaleIndex - 1))}
              onIncrement={() =>
                setTranslationScaleIndex(Math.min(translationFontScale.length - 1, translationScaleIndex + 1))
              }
              disabledDecrement={translationScaleIndex <= 0}
              disabledIncrement={translationScaleIndex >= translationFontScale.length - 1}
            />
          </View>
          <View style={[styles.previewWrap, { borderTopColor: colors.divider }]}>
            <Text
              style={[styles.translationPreview, { color: colors.textPrimary, fontSize: translationPx }]}
              accessibilityLabel={`Translation text preview at ${translationPx} pixels`}
            >
              In the name of Allah, the Most Gracious, the Most Merciful.
            </Text>
          </View>
        </Card>

        <SectionLabel label="Line Spacing" />
        <Card style={styles.card}>
          <SegmentedControl<LineSpacing>
            segments={[
              { label: 'Compact', value: 'compact' },
              { label: 'Normal', value: 'normal' },
              { label: 'Relaxed', value: 'relaxed' },
            ]}
            value={lineSpacing}
            onChange={setLineSpacing}
          />
        </Card>

        <SectionLabel label="View Mode" />
        <Card style={styles.card}>
          <SegmentedControl<QuranViewMode>
            segments={[
              { label: 'Arabic Only', value: 'arabic-only' },
              { label: 'Arabic + Translation', value: 'arabic-translation' },
              { label: 'Translation Only', value: 'translation-only' },
            ]}
            value={viewMode}
            onChange={setViewMode}
          />
        </Card>

        <SectionLabel label="Reciter" />
        <Card style={styles.card}>
          <SettingsRow
            icon="headset-outline"
            label="Change reciter"
            description="Preview a voice, then select it"
            value={getReciter(reciterId).name}
            showChevron
            onPress={() => router.push('/listen/reciter-selection')}
          />
        </Card>

        <SectionLabel label="Translation" />
        <Card style={styles.card}>
          <SettingsRow
            icon="language-outline"
            label="English / Urdu"
            description="Change the translation shown under each Ayah"
            showChevron
            onPress={() => router.push('/translation-selection')}
          />
        </Card>

        <SectionLabel label="Tafsir" />
        <Card style={styles.card}>
          <SettingsRow
            icon="reader-outline"
            label="Show Tafsir"
            description="Open Tafsir from each Ayah"
            toggleValue={showTafsir}
            onToggle={setShowTafsir}
          />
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
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperLabel: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.base,
  },
  previewWrap: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  arabicPreview: {
    fontFamily: fontFamily.arabicRegular,
    textAlign: 'center',
  },
  translationPreview: {
    fontFamily: fontFamily.body,
    textAlign: 'center',
  },
});
