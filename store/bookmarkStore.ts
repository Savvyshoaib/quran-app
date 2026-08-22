import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { syncService } from '../services/sync/syncService';
import { persistKey, zustandAsyncStorage } from './persist';
import { getCurrentUserId } from './sessionRef';

export interface BookmarkCollection {
  id: string;
  name: string;
  createdAt: number;
}

export interface Bookmark {
  id: string;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabicPreview: string;
  translationPreview: string;
  collectionId: string;
  note?: string;
  createdAt: number;
}

const DEFAULT_COLLECTIONS: BookmarkCollection[] = [
  { id: 'daily-reading', name: 'Daily Reading', createdAt: Date.now() },
  { id: 'memorization', name: 'Memorization', createdAt: Date.now() },
  { id: 'reflection', name: 'Reflection', createdAt: Date.now() },
  { id: 'favorites', name: 'Favorite Ayahs', createdAt: Date.now() },
];

function currentUserId(): string | null {
  return getCurrentUserId();
}

interface BookmarkState {
  bookmarks: Bookmark[];
  collections: BookmarkCollection[];

  addBookmark: (b: Omit<Bookmark, 'id' | 'createdAt' | 'collectionId'> & { collectionId?: string }) => void;
  removeBookmark: (id: string) => void;
  isBookmarked: (surahNumber: number, ayahNumber: number) => boolean;
  updateNote: (id: string, note: string) => void;
  moveToCollection: (id: string, collectionId: string) => void;

  createCollection: (name: string) => void;
  deleteCollection: (id: string) => void;

  /** One-time merge of remote rows pulled on sign-in (see authStore.ts). */
  mergeRemote: (
    remoteCollections: { id: string; name: string }[],
    remoteBookmarks: {
      id: string;
      collection_id: string | null;
      surah_number: number;
      surah_name: string;
      ayah_number: number;
      arabic_preview: string | null;
      translation_preview: string | null;
      note: string | null;
    }[]
  ) => void;
}

export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set, get) => ({
      bookmarks: [],
      collections: DEFAULT_COLLECTIONS,

      addBookmark: ({ collectionId = 'favorites', ...rest }) => {
        if (get().isBookmarked(rest.surahNumber, rest.ayahNumber)) return;
        const bookmark: Bookmark = {
          ...rest,
          id: `${rest.surahNumber}-${rest.ayahNumber}-${Date.now()}`,
          collectionId,
          createdAt: Date.now(),
        };
        set({ bookmarks: [bookmark, ...get().bookmarks] });
        const userId = currentUserId();
        if (userId) void syncService.upsertBookmark(userId, bookmark);
      },

      removeBookmark: (id) => {
        set({ bookmarks: get().bookmarks.filter((b) => b.id !== id) });
        const userId = currentUserId();
        if (userId) void syncService.deleteBookmark(userId, id);
      },

      isBookmarked: (surahNumber, ayahNumber) =>
        get().bookmarks.some((b) => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber),

      updateNote: (id, note) => {
        set({ bookmarks: get().bookmarks.map((b) => (b.id === id ? { ...b, note } : b)) });
        const userId = currentUserId();
        const bookmark = get().bookmarks.find((b) => b.id === id);
        if (userId && bookmark) void syncService.upsertBookmark(userId, bookmark);
      },

      moveToCollection: (id, collectionId) => {
        set({ bookmarks: get().bookmarks.map((b) => (b.id === id ? { ...b, collectionId } : b)) });
        const userId = currentUserId();
        const bookmark = get().bookmarks.find((b) => b.id === id);
        if (userId && bookmark) void syncService.upsertBookmark(userId, bookmark);
      },

      createCollection: (name) => {
        const collection: BookmarkCollection = { id: `${Date.now()}`, name, createdAt: Date.now() };
        set({ collections: [...get().collections, collection] });
        const userId = currentUserId();
        if (userId) void syncService.upsertCollection(userId, collection);
      },

      deleteCollection: (id) => {
        set({
          collections: get().collections.filter((c) => c.id !== id),
          bookmarks: get().bookmarks.filter((b) => b.collectionId !== id),
        });
        const userId = currentUserId();
        if (userId) void syncService.deleteCollection(userId, id);
      },

      mergeRemote: (remoteCollections, remoteBookmarks) => {
        const { collections, bookmarks } = get();
        const existingCollectionIds = new Set(collections.map((c) => c.id));
        const newCollections = remoteCollections
          .filter((c) => !existingCollectionIds.has(c.id))
          .map((c) => ({ id: c.id, name: c.name, createdAt: Date.now() }));

        const existingKeys = new Set(bookmarks.map((b) => `${b.surahNumber}:${b.ayahNumber}`));
        const newBookmarks: Bookmark[] = remoteBookmarks
          .filter((b) => !existingKeys.has(`${b.surah_number}:${b.ayah_number}`))
          .map((b) => ({
            id: b.id,
            surahNumber: b.surah_number,
            surahName: b.surah_name,
            ayahNumber: b.ayah_number,
            arabicPreview: b.arabic_preview ?? '',
            translationPreview: b.translation_preview ?? '',
            collectionId: b.collection_id ?? 'favorites',
            note: b.note ?? undefined,
            createdAt: Date.now(),
          }));

        if (newCollections.length > 0 || newBookmarks.length > 0) {
          set({
            collections: [...collections, ...newCollections],
            bookmarks: [...newBookmarks, ...bookmarks],
          });
        }

        // Push anything that only exists locally up to the newly-linked account.
        const userId = currentUserId();
        if (userId) {
          const remoteBookmarkIds = new Set(remoteBookmarks.map((b) => `${b.surah_number}:${b.ayah_number}`));
          for (const b of bookmarks) {
            if (!remoteBookmarkIds.has(`${b.surahNumber}:${b.ayahNumber}`)) {
              void syncService.upsertBookmark(userId, b);
            }
          }
        }
      },
    }),
    {
      name: persistKey('bookmarks'),
      storage: zustandAsyncStorage,
    }
  )
);
