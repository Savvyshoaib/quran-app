import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import type { LastRead } from '../../store/progressStore';
import { ProgressBar } from '../ui/ProgressBar';

interface ContinueReadingCardProps {
  lastRead: LastRead | null;
  onPress: () => void;
}

export function ContinueReadingCard({ lastRead, onPress }: ContinueReadingCardProps) {
  const { colors } = useTheme();
  const progress = lastRead && lastRead.totalAyahs > 0 ? lastRead.ayahNumber / lastRead.totalAyahs : 0;

  return (
    <LinearGradient
      colors={[colors.heroGradientStart, colors.heroGradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <Ionicons name="moon" size={26} color="rgba(255,255,255,0.35)" style={styles.motif} />
      <Text style={styles.label}>Continue Reading</Text>

      {lastRead ? (
        <>
          <Text style={styles.surahName}>{lastRead.surahName}</Text>
          <Text style={styles.ayahText}>Ayah {lastRead.ayahNumber}</Text>
          <View style={styles.progressWrap}>
            <ProgressBar progress={progress} fillColor="#FFFFFF" trackColor="rgba(255,255,255,0.3)" />
          </View>
        </>
      ) : (
        <Text style={styles.surahName}>Start your first Surah</Text>
      )}

      <Pressable
        onPress={onPress}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel="Continue reading"
      >
        <Text style={styles.buttonText}>{lastRead ? 'Continue Reading' : 'Start Reading'}</Text>
        <Ionicons name="arrow-forward" size={16} color={colors.textOnAccent} />
      </Pressable>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.xxl,
    padding: spacing.xl,
    overflow: 'hidden',
  },
  motif: {
    position: 'absolute',
    top: spacing.lg,
    right: spacing.lg,
  },
  label: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: spacing.xs,
  },
  surahName: {
    fontFamily: fontFamily.headingBold,
    fontSize: fontSize.xxl,
    color: '#FFFFFF',
  },
  ayahText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
    marginBottom: spacing.md,
  },
  progressWrap: {
    marginBottom: spacing.lg,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: radii.pill,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.lg,
  },
  buttonText: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.sm,
    color: '#2B2013',
  },
});
