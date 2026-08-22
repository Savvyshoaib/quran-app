import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { Header } from '../../../components/ui/Header';
import { Divider } from '../../../components/ui/Divider';
import { EmptyState } from '../../../components/ui/EmptyState';
import { AnimatedPressable } from '../../../components/ui/AnimatedPressable';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../../constants';
import { useEntranceAnimation } from '../../../hooks/useEntranceAnimation';
import { useTheme } from '../../../hooks/useTheme';
import { useBookmarkStore, type Bookmark } from '../../../store/bookmarkStore';

type SortMode = 'date' | 'surah';

/** Staggers a list row's entrance; delay is capped so long lists finish quickly. */
function AnimatedRow({ index, children }: { index: number; children: React.ReactNode }) {
  const style = useEntranceAnimation({ delay: Math.min(index * 40, 320) });
  return <Animated.View style={style}>{children}</Animated.View>;
}

export default function BookmarkCollectionScreen() {
  const params = useLocalSearchParams<{ id: string; sort?: string }>();
  const collectionId = params.id;
  const sortMode: SortMode = params.sort === 'surah' ? 'surah' : 'date';

  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const collections = useBookmarkStore((s) => s.collections);
  const bookmarks = useBookmarkStore((s) => s.bookmarks);
  const removeBookmark = useBookmarkStore((s) => s.removeBookmark);
  const updateNote = useBookmarkStore((s) => s.updateNote);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');

  const collection = collections.find((c) => c.id === collectionId);

  const items = useMemo(() => {
    const filtered = bookmarks.filter((b) => b.collectionId === collectionId);
    if (sortMode === 'surah') {
      return [...filtered].sort((a, b) => a.surahNumber - b.surahNumber || a.ayahNumber - b.ayahNumber);
    }
    return [...filtered].sort((a, b) => b.createdAt - a.createdAt);
  }, [bookmarks, collectionId, sortMode]);

  const startEditingNote = (bookmark: Bookmark) => {
    setEditingId(bookmark.id);
    setDraftNote(bookmark.note ?? '');
  };

  const saveNote = (bookmark: Bookmark) => {
    updateNote(bookmark.id, draftNote.trim());
    setEditingId(null);
    setDraftNote('');
  };

  const cancelEditingNote = () => {
    setEditingId(null);
    setDraftNote('');
  };

  const handleRemove = (bookmark: Bookmark) => {
    Alert.alert('Remove bookmark?', `Remove Ayah ${bookmark.ayahNumber} from ${collection?.name ?? 'this collection'}.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeBookmark(bookmark.id) },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title={collection?.name ?? 'Collection'} showBack />

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={Divider}
        renderItem={({ item, index }) => (
          <AnimatedRow index={index}>
            <BookmarkRow
              bookmark={item}
              isEditing={editingId === item.id}
              draftNote={draftNote}
              onChangeDraftNote={setDraftNote}
              onPress={() => router.push(`/quran/surah/${item.surahNumber}?ayah=${item.ayahNumber}`)}
              onEditNote={() => startEditingNote(item)}
              onSaveNote={() => saveNote(item)}
              onCancelNote={cancelEditingNote}
              onRemove={() => handleRemove(item)}
            />
          </AnimatedRow>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="bookmark-outline"
            title="No bookmarks here yet"
            message="Bookmark Ayahs while reading and add them to this collection."
          />
        }
      />
    </View>
  );
}

function BookmarkRow({
  bookmark,
  isEditing,
  draftNote,
  onChangeDraftNote,
  onPress,
  onEditNote,
  onSaveNote,
  onCancelNote,
  onRemove,
}: {
  bookmark: Bookmark;
  isEditing: boolean;
  draftNote: string;
  onChangeDraftNote: (v: string) => void;
  onPress: () => void;
  onEditNote: () => void;
  onSaveNote: () => void;
  onCancelNote: () => void;
  onRemove: () => void;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <AnimatedPressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${bookmark.surahName} ayah ${bookmark.ayahNumber}`}
        style={styles.rowContent}
      >
        <View style={styles.rowHeader}>
          <Text style={[styles.surahLabel, { color: colors.textPrimary }]}>
            {bookmark.surahName} · Ayah {bookmark.ayahNumber}
          </Text>
        </View>
        <Text
          style={[styles.arabicPreview, { color: colors.textPrimary, fontFamily: fontFamily.arabicRegular }]}
          numberOfLines={1}
        >
          {bookmark.arabicPreview}
        </Text>
        <Text style={[styles.translationPreview, { color: colors.textSecondary }]} numberOfLines={2}>
          {bookmark.translationPreview}
        </Text>
        {!isEditing && bookmark.note ? (
          <View style={styles.noteDisplay}>
            <Ionicons name="document-text-outline" size={14} color={colors.textTertiary} />
            <Text style={[styles.noteText, { color: colors.textTertiary }]} numberOfLines={2}>
              {bookmark.note}
            </Text>
          </View>
        ) : null}
      </AnimatedPressable>

      {isEditing ? (
        <View style={[styles.editRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TextInput
            value={draftNote}
            onChangeText={onChangeDraftNote}
            placeholder="Add a note..."
            placeholderTextColor={colors.textTertiary}
            style={[styles.editInput, { color: colors.textPrimary, fontFamily: fontFamily.body }]}
            autoFocus
            multiline
            accessibilityLabel="Bookmark note"
          />
          <View style={styles.editActions}>
            <Pressable
              onPress={onCancelNote}
              style={styles.editActionBtn}
              accessibilityRole="button"
              accessibilityLabel="Cancel note edit"
              hitSlop={8}
            >
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </Pressable>
            <Pressable
              onPress={onSaveNote}
              style={styles.editActionBtn}
              accessibilityRole="button"
              accessibilityLabel="Save note"
              hitSlop={8}
            >
              <Ionicons name="checkmark" size={20} color={colors.primary} />
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.rowActions}>
          <Pressable
            onPress={onEditNote}
            style={styles.actionBtn}
            accessibilityRole="button"
            accessibilityLabel={bookmark.note ? 'Edit note' : 'Add note'}
            hitSlop={8}
          >
            <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
          </Pressable>
          <Pressable
            onPress={onRemove}
            style={styles.actionBtn}
            accessibilityRole="button"
            accessibilityLabel="Remove bookmark"
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={18} color={colors.error} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  row: {
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  rowContent: {
    gap: 4,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  surahLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.base,
  },
  arabicPreview: {
    fontSize: fontSize.xl,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: 2,
  },
  translationPreview: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
  },
  noteDisplay: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
    marginTop: 2,
  },
  noteText: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    fontStyle: 'italic',
  },
  rowActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  actionBtn: {
    width: touchTarget.min,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: spacing.xs,
  },
  editInput: {
    flex: 1,
    fontSize: fontSize.sm,
    maxHeight: 80,
    minHeight: 36,
  },
  editActions: {
    flexDirection: 'row',
    gap: spacing.xxs,
  },
  editActionBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
