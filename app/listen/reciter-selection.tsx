import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ReciterRow } from '../../components/audio/ReciterRow';
import { Divider } from '../../components/ui/Divider';
import { Header } from '../../components/ui/Header';
import { fontFamily, fontSize, spacing } from '../../constants';
import { useHaptics } from '../../hooks/useHaptics';
import { useTheme } from '../../hooks/useTheme';
import { reciters, type Reciter } from '../../services/audio/reciters';
import { useAudioStore } from '../../store/audioStore';
import { usePrefsStore } from '../../store/prefsStore';

const PREVIEW_TARGET = { surahNumber: 1, surahName: 'Al-Fatihah', ayahNumber: 1, totalAyahs: 7 };

export default function ReciterSelectionScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { selection } = useHaptics();

  const reciterId = usePrefsStore((s) => s.reciterId);
  const setReciterId = usePrefsStore((s) => s.setReciterId);
  const playAyah = useAudioStore((s) => s.playAyah);
  const togglePlayPause = useAudioStore((s) => s.togglePlayPause);
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const activeReciterId = useAudioStore((s) => s.activeReciterId);

  const handleSelect = (reciter: Reciter) => {
    if (reciter.id !== reciterId) {
      setReciterId(reciter.id);
      selection();
    }
  };

  const handlePreview = async (reciter: Reciter) => {
    if (activeReciterId === reciter.id && isPlaying) {
      await togglePlayPause();
      return;
    }
    await playAyah(PREVIEW_TARGET, reciter.id);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      <Header title="Reciters" showBack />

      <FlatList
        data={reciters}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={Divider}
        ListHeaderComponent={
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Tap play to hear a sample of Al-Fatihah before you change reciter.
          </Text>
        }
        renderItem={({ item }) => (
          <ReciterRow
            reciter={item}
            selected={item.id === reciterId}
            onPress={() => handleSelect(item)}
            onPreview={() => handlePreview(item)}
            isPreviewing={activeReciterId === item.id && isPlaying}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  hint: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    marginBottom: spacing.md,
    lineHeight: fontSize.sm * 1.5,
  },
});
