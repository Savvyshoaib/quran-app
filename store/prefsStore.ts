import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_ARABIC_SCALE_INDEX, DEFAULT_TRANSLATION_SCALE_INDEX } from '../constants/typography';
import { DEFAULT_RECITER_ID } from '../services/audio/reciters';
import { syncService } from '../services/sync/syncService';
import { persistKey, zustandAsyncStorage } from './persist';
import { getCurrentUserId } from './sessionRef';

export type LineSpacing = 'compact' | 'normal' | 'relaxed';
export type QuranViewMode = 'arabic-only' | 'arabic-translation' | 'translation-only';
export type RepeatMode = 'off' | 'ayah' | 'surah';
export type AudioQuality = 'standard' | 'high';
export type AppLanguage = 'en' | 'ur' | 'ar';
export type TranslationLanguage = 'en-sahih' | 'ur-jalandhry' | 'en-ur';

interface PrefsState {
  hasCompletedOnboarding: boolean;
  setOnboardingComplete: (done: boolean) => void;

  appLanguage: AppLanguage;
  translationLanguage: TranslationLanguage;
  setAppLanguage: (lang: AppLanguage) => void;
  setTranslationLanguage: (lang: TranslationLanguage) => void;

  arabicScaleIndex: number;
  translationScaleIndex: number;
  lineSpacing: LineSpacing;
  viewMode: QuranViewMode;
  showTafsir: boolean;
  setArabicScaleIndex: (i: number) => void;
  setTranslationScaleIndex: (i: number) => void;
  setLineSpacing: (v: LineSpacing) => void;
  setViewMode: (v: QuranViewMode) => void;
  setShowTafsir: (v: boolean) => void;

  reciterId: string;
  autoPlayNext: boolean;
  repeatMode: RepeatMode;
  audioQuality: AudioQuality;
  setReciterId: (id: string) => void;
  setAutoPlayNext: (v: boolean) => void;
  setRepeatMode: (v: RepeatMode) => void;
  setAudioQuality: (v: AudioQuality) => void;

  dailyAyahGoal: number;
  dailyTimeGoalMinutes: number;
  setDailyAyahGoal: (n: number) => void;
  setDailyTimeGoalMinutes: (n: number) => void;

  dailyReminderEnabled: boolean;
  readingReminderEnabled: boolean;
  setDailyReminderEnabled: (v: boolean) => void;
  setReadingReminderEnabled: (v: boolean) => void;
}

export const usePrefsStore = create<PrefsState>()(
  persist(
    (set) => ({
      hasCompletedOnboarding: false,
      setOnboardingComplete: (hasCompletedOnboarding) => set({ hasCompletedOnboarding }),

      appLanguage: 'en',
      translationLanguage: 'en-sahih',
      setAppLanguage: (appLanguage) => set({ appLanguage }),
      setTranslationLanguage: (translationLanguage) => set({ translationLanguage }),

      arabicScaleIndex: DEFAULT_ARABIC_SCALE_INDEX,
      translationScaleIndex: DEFAULT_TRANSLATION_SCALE_INDEX,
      lineSpacing: 'normal',
      viewMode: 'arabic-translation',
      showTafsir: false,
      setArabicScaleIndex: (arabicScaleIndex) => set({ arabicScaleIndex }),
      setTranslationScaleIndex: (translationScaleIndex) => set({ translationScaleIndex }),
      setLineSpacing: (lineSpacing) => set({ lineSpacing }),
      setViewMode: (viewMode) => set({ viewMode }),
      setShowTafsir: (showTafsir) => set({ showTafsir }),

      reciterId: DEFAULT_RECITER_ID,
      autoPlayNext: true,
      repeatMode: 'off',
      audioQuality: 'standard',
      setReciterId: (reciterId) => set({ reciterId }),
      setAutoPlayNext: (autoPlayNext) => set({ autoPlayNext }),
      setRepeatMode: (repeatMode) => set({ repeatMode }),
      setAudioQuality: (audioQuality) => set({ audioQuality }),

      dailyAyahGoal: 10,
      dailyTimeGoalMinutes: 15,
      setDailyAyahGoal: (dailyAyahGoal) => set({ dailyAyahGoal }),
      setDailyTimeGoalMinutes: (dailyTimeGoalMinutes) => set({ dailyTimeGoalMinutes }),

      dailyReminderEnabled: false,
      readingReminderEnabled: false,
      setDailyReminderEnabled: (dailyReminderEnabled) => set({ dailyReminderEnabled }),
      setReadingReminderEnabled: (readingReminderEnabled) => set({ readingReminderEnabled }),
    }),
    {
      name: persistKey('prefs'),
      storage: zustandAsyncStorage,
    }
  )
);

// Debounced write-through to Supabase when signed in — avoids firing a
// request on every keystroke/tap while still staying eventually consistent.
let prefsSyncTimer: ReturnType<typeof setTimeout> | null = null;
usePrefsStore.subscribe((state) => {
  const userId = getCurrentUserId();
  if (!userId) return;

  if (prefsSyncTimer) clearTimeout(prefsSyncTimer);
  prefsSyncTimer = setTimeout(() => {
    void syncService.upsertPreferences(userId, {
      app_language: state.appLanguage,
      translation_language: state.translationLanguage,
      reciter_id: state.reciterId,
      arabic_scale_index: state.arabicScaleIndex,
      translation_scale_index: state.translationScaleIndex,
      line_spacing: state.lineSpacing,
      view_mode: state.viewMode,
      daily_ayah_goal: state.dailyAyahGoal,
      daily_time_goal_minutes: state.dailyTimeGoalMinutes,
    });
  }, 800);
});
