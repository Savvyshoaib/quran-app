import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ErrorState } from '../../../components/ui/ErrorState';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { SkeletonParagraph } from '../../../components/ui/Skeleton';
import { fontFamily, fontSize, spacing, touchTarget } from '../../../constants';
import { useTheme } from '../../../hooks/useTheme';
import { tafsirService, tafsirSources, type TafsirEntry } from '../../../services/tafsir/tafsirService';

export default function TafsirScreen() {
  const { surahId, ayahId } = useLocalSearchParams<{ surahId: string; ayahId: string }>();
  const surahNumber = Number(surahId);
  const ayahNumber = Number(ayahId);
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [sourceId, setSourceId] = useState<string>(tafsirSources[0]?.id ?? '');
  const [status, setStatus] = useState<'loading' | 'available' | 'not-connected' | 'error'>('loading');
  const [entry, setEntry] = useState<TafsirEntry | null>(null);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const result = await tafsirService.getTafsir(surahNumber, ayahNumber, sourceId);
      setEntry(result.entry);
      setStatus(result.availability);
    } catch {
      setStatus('error');
    }
  }, [surahNumber, ayahNumber, sourceId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8} style={styles.iconButton} accessibilityRole="button" accessibilityLabel="Go back">
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
          {`Surah ${surahId}:${ayahId} · Tafsir`}
        </Text>
        <View style={styles.iconButton} />
      </View>

      {tafsirSources.length > 0 ? (
        <View style={styles.sourceRow}>
          <SegmentedControl
            segments={tafsirSources.map((source) => ({ label: source.name, value: source.id }))}
            value={sourceId}
            onChange={setSourceId}
          />
        </View>
      ) : null}

      {status === 'loading' ? (
        <SkeletonParagraph lines={8} />
      ) : status === 'error' ? (
        <ErrorState message="Unable to load Tafsir." onRetry={load} />
      ) : status === 'available' && entry ? (
        <ScrollView contentContainerStyle={styles.textWrap}>
          <Text style={[styles.entryText, { color: colors.textPrimary }]}>{entry.text}</Text>

          <View style={[styles.sourceRowInline, { borderTopColor: colors.divider }]}>
            <Ionicons name="book-outline" size={14} color={colors.textTertiary} />
            <Text style={[styles.sourceText, { color: colors.textTertiary }]}>
              {entry.source.name}
              {entry.source.author ? ` · ${entry.source.author}` : ''}
            </Text>
          </View>

          {entry.references && entry.references.length > 0 ? (
            <View style={[styles.referencesWrap, { borderTopColor: colors.divider }]}>
              <Text style={[styles.referencesTitle, { color: colors.textTertiary }]}>References</Text>
              {entry.references.map((ref, i) => (
                <Text key={i} style={[styles.referenceItem, { color: colors.textTertiary }]}>
                  {'•'} {ref}
                </Text>
              ))}
            </View>
          ) : null}
        </ScrollView>
      ) : (
        <EmptyState
          icon="book-outline"
          title="Tafsir not available yet"
          message="Tafsir will appear here once connected to a verified source."
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  iconButton: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.md,
  },
  sourceRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  textWrap: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  entryText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
    lineHeight: fontSize.base * 1.6,
  },
  sourceRowInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    marginTop: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  sourceText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.xs,
  },
  // Visually distinct from the Tafsir body — smaller, muted, divider-led —
  // so citations read as references, not more body text.
  referencesWrap: {
    marginTop: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  referencesTitle: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  referenceItem: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    lineHeight: fontSize.xs * 1.6,
    marginBottom: spacing.xxs,
  },
});
