import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ErrorState } from '../../../components/ui/ErrorState';
import { SkeletonList } from '../../../components/ui/Skeleton';
import { useTheme } from '../../../hooks/useTheme';
import { quranService } from '../../../services/quran/quranService';
import type { JuzMeta } from '../../../services/quran/types';

/**
 * Juz screens redirect into the Surah reader at the Juz start ayah.
 */
export default function JuzRedirectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const [juz, setJuz] = useState<JuzMeta | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    const juzNumber = Number(id);
    quranService.getJuzIndex().then((list) => {
      if (!active) return;
      setJuz(list.find((entry) => entry.number === juzNumber) ?? null);
    });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (juz) {
      router.replace(`/quran/surah/${juz.startSurah}?ayah=${juz.startAyah}`);
    }
  }, [juz, router]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center' }}>
      {juz === null ? (
        <ErrorState message="This Juz could not be found." onRetry={() => router.back()} />
      ) : (
        <SkeletonList count={4} />
      )}
    </View>
  );
}
