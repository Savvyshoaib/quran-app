import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { syncService } from '../services/sync/syncService';
import { persistKey, zustandAsyncStorage } from './persist';
import { getCurrentUserId } from './sessionRef';

export interface LastRead {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  totalAyahs: number;
}

export interface HistoryEntry {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  timestamp: number;
}

function todayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function isYesterday(dateKey: string, today: string): boolean {
  const d = new Date(dateKey);
  const t = new Date(today);
  const diffDays = Math.round((t.getTime() - d.getTime()) / 86_400_000);
  return diffDays === 1;
}

function currentUserId(): string | null {
  return getCurrentUserId();
}

interface ProgressState {
  lastRead: LastRead | null;
  history: HistoryEntry[];
  streakCount: number;
  lastActiveDate: string | null;
  ayahsReadToday: number;
  totalAyahsRead: number;

  markAyahRead: (entry: Omit<HistoryEntry, 'timestamp'> & { totalAyahs?: number }) => void;
  rollDailyIfNeeded: () => void;
  clearHistory: () => void;

  /** One-time merge of the remote row pulled on sign-in (see authStore.ts). */
  mergeRemote: (remote: {
    last_surah_number: number | null;
    last_surah_name: string | null;
    last_ayah_number: number | null;
    streak_count: number;
    last_active_date: string | null;
    ayahs_read_today: number;
    total_ayahs_read: number;
  } | null) => void;
  mergeRemoteHistory: (
    rows: { surah_number: number; surah_name: string; ayah_number: number; read_at: string }[]
  ) => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      lastRead: null,
      history: [],
      streakCount: 0,
      lastActiveDate: null,
      ayahsReadToday: 0,
      totalAyahsRead: 0,

      markAyahRead: ({ surahNumber, surahName, ayahNumber, totalAyahs }) => {
        const { lastActiveDate, streakCount, ayahsReadToday, totalAyahsRead, history, lastRead } = get();
        const today = todayKey();
        const nextLastRead: LastRead = {
          surahNumber,
          surahName,
          ayahNumber,
          totalAyahs: totalAyahs ?? lastRead?.totalAyahs ?? 0,
        };

        if (lastRead?.surahNumber === surahNumber && lastRead?.ayahNumber === ayahNumber) {
          if (nextLastRead.totalAyahs !== lastRead.totalAyahs) {
            set({ lastRead: nextLastRead });
          }
          return;
        }

        let nextStreak = streakCount;
        let nextAyahsToday = ayahsReadToday;

        if (lastActiveDate !== today) {
          nextAyahsToday = 0;
          if (lastActiveDate && isYesterday(lastActiveDate, today)) {
            nextStreak = streakCount + 1;
          } else {
            nextStreak = 1;
          }
        }

        const newEntry: HistoryEntry = { surahNumber, surahName, ayahNumber, timestamp: Date.now() };
        const filteredHistory = history.filter(
          (h) => !(h.surahNumber === surahNumber && h.ayahNumber === ayahNumber)
        );
        const nextTotal = totalAyahsRead + 1;

        set({
          lastRead: nextLastRead,
          history: [newEntry, ...filteredHistory].slice(0, 100),
          lastActiveDate: today,
          streakCount: nextStreak,
          ayahsReadToday: nextAyahsToday + 1,
          totalAyahsRead: nextTotal,
        });

        const userId = currentUserId();
        if (userId) {
          void syncService.upsertProgress(userId, nextLastRead, {
            streakCount: nextStreak,
            lastActiveDate: today,
            ayahsReadToday: nextAyahsToday + 1,
            totalAyahsRead: nextTotal,
          });
          void syncService.insertHistory(userId, newEntry);
        }
      },

      rollDailyIfNeeded: () => {
        const { lastActiveDate, ayahsReadToday } = get();
        const today = todayKey();
        if (lastActiveDate && lastActiveDate !== today && ayahsReadToday !== 0) {
          set({ ayahsReadToday: 0 });
        }
      },

      clearHistory: () => set({ history: [] }),

      mergeRemote: (remote) => {
        if (!remote) return;
        const local = get();
        // Whichever side has read more is treated as the more complete
        // history — a pragmatic heuristic, not a full merge of both logs.
        const remoteHasProgress =
          remote.total_ayahs_read > 0 || Boolean(remote.last_surah_number);
        if (remote.total_ayahs_read > local.totalAyahsRead || (!local.lastRead && remoteHasProgress)) {
          const today = todayKey();
          set({
            lastRead:
              remote.last_surah_number && remote.last_surah_name && remote.last_ayah_number
                ? {
                    surahNumber: remote.last_surah_number,
                    surahName: remote.last_surah_name,
                    ayahNumber: remote.last_ayah_number,
                    totalAyahs: local.lastRead?.totalAyahs ?? 0,
                  }
                : local.lastRead,
            streakCount: remote.streak_count,
            lastActiveDate: remote.last_active_date,
            ayahsReadToday:
              remote.last_active_date === today ? remote.ayahs_read_today : 0,
            totalAyahsRead: remote.total_ayahs_read,
          });
        }
      },

      mergeRemoteHistory: (rows) => {
        if (!rows.length) return;
        const mapped: HistoryEntry[] = rows.map((row) => ({
          surahNumber: row.surah_number,
          surahName: row.surah_name,
          ayahNumber: row.ayah_number,
          timestamp: new Date(row.read_at).getTime(),
        }));
        const byKey = new Map<string, HistoryEntry>();
        for (const entry of [...mapped, ...get().history]) {
          const key = `${entry.surahNumber}:${entry.ayahNumber}`;
          const existing = byKey.get(key);
          if (!existing || entry.timestamp > existing.timestamp) {
            byKey.set(key, entry);
          }
        }
        set({
          history: [...byKey.values()].sort((a, b) => b.timestamp - a.timestamp).slice(0, 100),
        });
      },
    }),
    {
      name: persistKey('progress'),
      storage: zustandAsyncStorage,
    }
  )
);
