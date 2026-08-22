import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated from 'react-native-reanimated';
import { Header } from '../../components/ui/Header';
import { SearchBar } from '../../components/ui/SearchBar';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { EmptyState } from '../../components/ui/EmptyState';
import { AnimatedPressable } from '../../components/ui/AnimatedPressable';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../constants';
import { useEntranceAnimation } from '../../hooks/useEntranceAnimation';
import { useTheme } from '../../hooks/useTheme';
import { useBookmarkStore, type Bookmark, type BookmarkCollection } from '../../store/bookmarkStore';

type SortMode = 'date' | 'surah';

/** Staggers a list row's entrance; delay is capped so long lists finish quickly. */
function AnimatedRow({ index, children }: { index: number; children: React.ReactNode }) {
  const style = useEntranceAnimation({ delay: Math.min(index * 40, 320) });
  return <Animated.View style={style}>{children}</Animated.View>;
}

const DEFAULT_COLLECTION_IDS = new Set(['daily-reading', 'memorization', 'reflection', 'favorites']);

function collectionIcon(id: string): keyof typeof Ionicons.glyphMap {
  switch (id) {
    case 'daily-reading':
      return 'sunny-outline';
    case 'memorization':
      return 'school-outline';
    case 'reflection':
      return 'chatbubble-ellipses-outline';
    case 'favorites':
      return 'heart-outline';
    default:
      return 'bookmark-outline';
  }
}

export default function BookmarksHubScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const bookmarks = useBookmarkStore((s) => s.bookmarks);
  const collections = useBookmarkStore((s) => s.collections);
  const createCollection = useBookmarkStore((s) => s.createCollection);
  const deleteCollection = useBookmarkStore((s) => s.deleteCollection);

  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('date');
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const collectionsWithCount = useMemo(
    () =>
      collections.map((c) => ({
        ...c,
        count: bookmarks.filter((b) => b.collectionId === c.id).length,
      })),
    [collections, bookmarks]
  );

  const filteredBookmarks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return bookmarks.filter(
      (b) =>
        b.translationPreview.toLowerCase().includes(q) ||
        b.arabicPreview.toLowerCase().includes(q) ||
        b.surahName.toLowerCase().includes(q)
    );
  }, [bookmarks, query]);

  const handleCreateCollection = () => {
    const name = newName.trim();
    if (!name) return;
    createCollection(name);
    setNewName('');
    setIsAdding(false);
  };

  const handleDeleteCollection = (collection: BookmarkCollection) => {
    Alert.alert(
      'Delete collection?',
      `"${collection.name}" and any bookmarks saved to it will be removed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteCollection(collection.id) },
      ]
    );
  };

  const isSearching = query.trim().length > 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <Header title="Bookmarks" showBack />

      <View style={styles.controls}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search bookmarks" />
        {!isSearching && bookmarks.length > 0 ? (
          <>
            <View style={{ height: spacing.sm }} />
            <SegmentedControl
              segments={[
                { label: 'Date Added', value: 'date' },
                { label: 'Surah Order', value: 'surah' },
              ]}
              value={sortMode}
              onChange={setSortMode}
            />
          </>
        ) : null}
      </View>

      {bookmarks.length === 0 ? (
        <EmptyState
          icon="bookmark-outline"
          title="No bookmarks yet"
          message="Your bookmarked Ayahs will appear here."
        />
      ) : isSearching ? (
        <FlatList
          data={filteredBookmarks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => (
            <AnimatedRow index={index}>
              <BookmarkSearchRow
                bookmark={item}
                onPress={() => router.push(`/quran/surah/${item.surahNumber}?ayah=${item.ayahNumber}`)}
              />
            </AnimatedRow>
          )}
          ListEmptyComponent={
            <EmptyState icon="search-outline" title="No matches" message="Try a different search term." />
          }
        />
      ) : (
        <FlatList
          data={collectionsWithCount}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
          ListHeaderComponent={
            <View style={styles.addSection}>
              {isAdding ? (
                <View style={[styles.addRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <TextInput
                    value={newName}
                    onChangeText={setNewName}
                    placeholder="Collection name"
                    placeholderTextColor={colors.textTertiary}
                    style={[styles.addInput, { color: colors.textPrimary, fontFamily: fontFamily.body }]}
                    autoFocus
                    onSubmitEditing={handleCreateCollection}
                    returnKeyType="done"
                    accessibilityLabel="New collection name"
                  />
                  <Pressable
                    onPress={handleCreateCollection}
                    style={styles.addActionBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Save collection"
                    hitSlop={8}
                  >
                    <Ionicons name="checkmark" size={22} color={colors.primary} />
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setIsAdding(false);
                      setNewName('');
                    }}
                    style={styles.addActionBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Cancel new collection"
                    hitSlop={8}
                  >
                    <Ionicons name="close" size={22} color={colors.textSecondary} />
                  </Pressable>
                </View>
              ) : (
                <AnimatedPressable
                  onPress={() => setIsAdding(true)}
                  style={[styles.newCollectionBtn, { borderColor: colors.border }]}
                  accessibilityRole="button"
                  accessibilityLabel="Create new collection"
                >
                  <Ionicons name="add" size={18} color={colors.primary} />
                  <Text style={[styles.newCollectionLabel, { color: colors.primary }]}>New Collection</Text>
                </AnimatedPressable>
              )}
            </View>
          }
          renderItem={({ item, index }) => (
            <AnimatedRow index={index}>
              <CollectionRow
                collection={item}
                count={item.count}
                onPress={() => router.push(`/bookmarks/collection/${item.id}?sort=${sortMode}`)}
                onDelete={!DEFAULT_COLLECTION_IDS.has(item.id) ? () => handleDeleteCollection(item) : undefined}
              />
            </AnimatedRow>
          )}
        />
      )}
    </View>
  );
}

function CollectionRow({
  collection,
  count,
  onPress,
  onDelete,
}: {
  collection: BookmarkCollection;
  count: number;
  onPress: () => void;
  onDelete?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <AnimatedPressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${collection.name}, ${count} bookmark${count === 1 ? '' : 's'}`}
      style={[styles.collectionCard, { backgroundColor: colors.card }]}
    >
      <View style={[styles.collectionIconWrap, { backgroundColor: colors.cardMuted }]}>
        <Ionicons name={collectionIcon(collection.id)} size={20} color={colors.primary} />
      </View>
      <Text style={[styles.collectionName, { color: colors.textPrimary }]} numberOfLines={1}>
        {collection.name}
      </Text>
      <View style={[styles.countBadge, { backgroundColor: colors.cardMuted }]}>
        <Text style={[styles.countText, { color: colors.textSecondary }]}>{count}</Text>
      </View>
      {onDelete ? (
        <Pressable
          onPress={onDelete}
          hitSlop={8}
          style={styles.deleteBtn}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${collection.name} collection`}
        >
          <Ionicons name="trash-outline" size={18} color={colors.textTertiary} />
        </Pressable>
      ) : (
        <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
      )}
    </AnimatedPressable>
  );
}

function BookmarkSearchRow({ bookmark, onPress }: { bookmark: Bookmark; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <AnimatedPressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${bookmark.surahName} ayah ${bookmark.ayahNumber}`}
      style={styles.searchRow}
    >
      <Text style={[styles.searchTitle, { color: colors.textPrimary }]}>
        {bookmark.surahName} · {bookmark.ayahNumber}
      </Text>
      <Text style={[styles.searchPreview, { color: colors.textSecondary }]} numberOfLines={2}>
        {bookmark.translationPreview}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controls: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  addSection: {
    marginBottom: spacing.md,
  },
  newCollectionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
    minHeight: touchTarget.min,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  newCollectionLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.base,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    minHeight: touchTarget.min,
    gap: spacing.xs,
  },
  addInput: {
    flex: 1,
    fontSize: fontSize.base,
  },
  addActionBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  collectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.lg,
    minHeight: touchTarget.min,
  },
  collectionIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  collectionName: {
    flex: 1,
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.base,
  },
  countBadge: {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  countText: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.xs,
  },
  deleteBtn: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -spacing.xs,
  },
  searchRow: {
    paddingVertical: spacing.sm,
    minHeight: touchTarget.min,
  },
  searchTitle: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.base,
  },
  searchPreview: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
});
