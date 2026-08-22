import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, radii, spacing } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import type { Ayah } from '../../services/quran/types';

interface ActionItem {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  active?: boolean;
}

interface AyahActionSheetProps {
  ayah: Ayah;
  isPlaying: boolean;
  isBookmarked: boolean;
  isFavorited: boolean;
  onPlay: () => void;
  onBookmark: () => void;
  onFavorite: () => void;
  onCopy: () => void;
  onShare: () => void;
  onViewTranslation: () => void;
  onViewTafsir: () => void;
  onAddNote: () => void;
}

export function AyahActionSheet({
  ayah,
  isPlaying,
  isBookmarked,
  isFavorited,
  onPlay,
  onBookmark,
  onFavorite,
  onCopy,
  onShare,
  onViewTranslation,
  onViewTafsir,
  onAddNote,
}: AyahActionSheetProps) {
  const { colors } = useTheme();

  const actions: ActionItem[] = [
    { key: 'play', icon: isPlaying ? 'pause' : 'play', label: isPlaying ? 'Pause Ayah' : 'Play Ayah', onPress: onPlay, active: isPlaying },
    { key: 'bookmark', icon: isBookmarked ? 'bookmark' : 'bookmark-outline', label: 'Bookmark', onPress: onBookmark, active: isBookmarked },
    { key: 'favorite', icon: isFavorited ? 'heart' : 'heart-outline', label: 'Add to Favorites', onPress: onFavorite, active: isFavorited },
    { key: 'copy', icon: 'copy-outline', label: 'Copy', onPress: onCopy },
    { key: 'share', icon: 'share-outline', label: 'Share', onPress: onShare },
    { key: 'translation', icon: 'language-outline', label: 'View Translation', onPress: onViewTranslation },
    { key: 'tafsir', icon: 'book-outline', label: 'View Tafsir', onPress: onViewTafsir },
    { key: 'note', icon: 'create-outline', label: 'Add Note', onPress: onAddNote },
  ];

  return (
    <View>
      <Text style={[styles.title, { color: colors.textPrimary }]}>
        Surah {ayah.surahNumber} · Ayah {ayah.ayahNumber}
      </Text>
      <View style={styles.grid}>
        {actions.map((action) => (
          <Pressable
            key={action.key}
            onPress={action.onPress}
            style={styles.item}
            accessibilityRole="button"
            accessibilityLabel={action.label}
          >
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: action.active ? colors.primary : colors.cardMuted },
              ]}
            >
              <Ionicons name={action.icon} size={20} color={action.active ? colors.textOnDark : colors.primary} />
            </View>
            <Text style={[styles.label, { color: colors.textPrimary }]} numberOfLines={2}>
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.base,
    marginBottom: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  item: {
    width: '25%',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxs,
  },
  label: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
});
