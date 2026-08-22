import { supabase } from '../supabase/client';
import type { Bookmark, BookmarkCollection } from '../../store/bookmarkStore';
import type { LastRead, HistoryEntry } from '../../store/progressStore';

/**
 * Best-effort write-through sync between the local Zustand+AsyncStorage
 * stores (source of truth for offline-first UX) and Supabase. Every
 * function here is fire-and-forget safe: sync failures are logged and
 * swallowed so a flaky connection never blocks or corrupts local state.
 * Only called when a user is signed in (see store/authStore.ts) — guest
 * use never touches this file.
 */
async function safeSync(label: string, fn: () => PromiseLike<{ error: unknown } | void>) {
  if (!supabase) return;
  try {
    const result = await fn();
    if (result && 'error' in result && result.error) {
      console.warn(`[sync] ${label} failed:`, result.error);
    }
  } catch (e) {
    console.warn(`[sync] ${label} threw:`, e);
  }
}

export const syncService = {
  upsertBookmark(userId: string, bookmark: Bookmark) {
    return safeSync('upsertBookmark', () =>
      supabase!.from('bookmarks').upsert({
        id: bookmark.id,
        user_id: userId,
        collection_id: bookmark.collectionId,
        surah_number: bookmark.surahNumber,
        surah_name: bookmark.surahName,
        ayah_number: bookmark.ayahNumber,
        arabic_preview: bookmark.arabicPreview,
        translation_preview: bookmark.translationPreview,
        note: bookmark.note ?? null,
      })
    );
  },

  deleteBookmark(userId: string, bookmarkId: string) {
    return safeSync('deleteBookmark', () =>
      supabase!.from('bookmarks').delete().eq('id', bookmarkId).eq('user_id', userId)
    );
  },

  upsertCollection(userId: string, collection: BookmarkCollection) {
    return safeSync('upsertCollection', () =>
      supabase!.from('bookmark_collections').upsert({ id: collection.id, user_id: userId, name: collection.name })
    );
  },

  deleteCollection(userId: string, collectionId: string) {
    return safeSync('deleteCollection', () =>
      supabase!.from('bookmark_collections').delete().eq('id', collectionId).eq('user_id', userId)
    );
  },

  upsertProgress(userId: string, lastRead: LastRead | null, meta: { streakCount: number; lastActiveDate: string | null; ayahsReadToday: number; totalAyahsRead: number }) {
    return safeSync('upsertProgress', () =>
      supabase!.from('reading_progress').upsert({
        user_id: userId,
        last_surah_number: lastRead?.surahNumber ?? null,
        last_surah_name: lastRead?.surahName ?? null,
        last_ayah_number: lastRead?.ayahNumber ?? null,
        streak_count: meta.streakCount,
        last_active_date: meta.lastActiveDate,
        ayahs_read_today: meta.ayahsReadToday,
        total_ayahs_read: meta.totalAyahsRead,
        updated_at: new Date().toISOString(),
      })
    );
  },

  insertHistory(userId: string, entry: HistoryEntry) {
    return safeSync('insertHistory', () =>
      supabase!.from('reading_history').insert({
        user_id: userId,
        surah_number: entry.surahNumber,
        surah_name: entry.surahName,
        ayah_number: entry.ayahNumber,
        read_at: new Date(entry.timestamp).toISOString(),
      })
    );
  },

  upsertPreferences(userId: string, prefs: Record<string, unknown>) {
    return safeSync('upsertPreferences', () =>
      supabase!.from('user_preferences').upsert({ user_id: userId, ...prefs, updated_at: new Date().toISOString() })
    );
  },

  /**
   * One-time pull on sign-in. Pragmatic merge (not a full CRDT): if the
   * remote has bookmarks the local store doesn't, adopt them; local-only
   * bookmarks get pushed up. For progress, whichever side has read more
   * ayahs total wins (best proxy for "the more complete history").
   */
  async pullAndMergeOnLogin(userId: string) {
    if (!supabase) return;
    try {
      const [
        { data: remoteBookmarks },
        { data: remoteCollections },
        { data: remoteProgress },
        { data: remotePrefs },
        { data: remoteHistory },
      ] = await Promise.all([
        supabase.from('bookmarks').select('*').eq('user_id', userId),
        supabase.from('bookmark_collections').select('*').eq('user_id', userId),
        supabase.from('reading_progress').select('*').eq('user_id', userId).maybeSingle(),
        supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
        supabase
          .from('reading_history')
          .select('*')
          .eq('user_id', userId)
          .order('read_at', { ascending: false })
          .limit(100),
      ]);

      return {
        remoteBookmarks: remoteBookmarks ?? [],
        remoteCollections: remoteCollections ?? [],
        remoteProgress: remoteProgress ?? null,
        remotePrefs: remotePrefs ?? null,
        remoteHistory: remoteHistory ?? [],
      };
    } catch (e) {
      console.warn('[sync] pullAndMergeOnLogin failed:', e);
      return null;
    }
  },
};
