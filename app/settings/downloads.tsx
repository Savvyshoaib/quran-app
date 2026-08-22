import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Header } from '../../components/ui/Header';
import { fontFamily, fontSize, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

export default function DownloadManagerScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="Downloads" showBack />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <EmptyState
          icon="download-outline"
          title="No downloads yet"
          message="You haven't downloaded any audio yet. Offline audio downloads are planned for a future update."
        />

        <Card style={styles.card}>
          <View style={styles.cacheRow}>
            <View style={[styles.cacheIconWrap, { backgroundColor: colors.cardMuted }]}>
              <Ionicons name="server-outline" size={18} color={colors.primary} />
            </View>
            <View style={styles.cacheTextWrap}>
              <Text style={[styles.cacheLabel, { color: colors.textPrimary }]}>Cache Size</Text>
              <Text style={[styles.cacheDescription, { color: colors.textSecondary }]}>
                Temporary audio and image cache used while browsing
              </Text>
            </View>
            <Text style={[styles.cacheValue, { color: colors.textSecondary }]}>0 MB</Text>
          </View>

          <Button
            label="Clear Cache"
            onPress={() => {}}
            variant="secondary"
            disabled
            style={styles.clearButton}
            accessibilityLabel="Clear cache, not yet available"
          />

          <Text style={[styles.note, { color: colors.textSecondary }]}>
            This is a Phase 1 placeholder. A full download manager for saving audio offline — with real cache
            calculation and per-Surah downloads — is planned for a future release.
          </Text>
        </Card>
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
  card: {
    marginTop: spacing.lg,
  },
  cacheRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cacheIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cacheTextWrap: {
    flex: 1,
  },
  cacheLabel: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.base,
  },
  cacheDescription: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  cacheValue: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.sm,
  },
  clearButton: {
    marginTop: spacing.lg,
  },
  note: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    lineHeight: fontSize.xs * 1.6,
    marginTop: spacing.md,
  },
});
