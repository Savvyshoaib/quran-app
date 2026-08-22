import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';
import { AUTH_REDIRECT_URL } from '../services/auth/redirect';
import { isSupabaseConfigured, supabase } from '../services/supabase/client';
import { syncService } from '../services/sync/syncService';
import { useBookmarkStore } from './bookmarkStore';
import { usePrefsStore } from './prefsStore';
import { useProgressStore } from './progressStore';
import { setCurrentUserId } from './sessionRef';

interface AuthState {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  initialize: () => void;
  signUp: (email: string, password: string) => Promise<{ error: string | null; needsEmailConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  clearError: () => void;
}

async function syncOnSignIn(userId: string) {
  const remote = await syncService.pullAndMergeOnLogin(userId);
  if (!remote) return;

  useBookmarkStore.getState().mergeRemote(remote.remoteCollections, remote.remoteBookmarks);
  useProgressStore.getState().mergeRemote(remote.remoteProgress);
  useProgressStore.getState().mergeRemoteHistory(remote.remoteHistory);

  if (remote.remotePrefs) {
    const p = remote.remotePrefs;
    usePrefsStore.setState({
      appLanguage: p.app_language,
      translationLanguage: p.translation_language,
      reciterId: p.reciter_id,
      arabicScaleIndex: p.arabic_scale_index,
      translationScaleIndex: p.translation_scale_index,
      lineSpacing: p.line_spacing,
      viewMode: p.view_mode,
      dailyAyahGoal: p.daily_ayah_goal,
      dailyTimeGoalMinutes: p.daily_time_goal_minutes,
    });
  }
}

/**
 * Thin wrapper around Supabase auth. Sign-in is entirely optional — guest
 * use of the app (local Zustand + AsyncStorage stores) works fully without
 * ever calling any of this (spec §20/21: never force auth for core reading).
 * When `isSupabaseConfigured` is false (no .env keys yet), every action
 * resolves with a clear error instead of throwing, so Settings/Account
 * screens can render a "not configured" state.
 */
export const useAuthStore = create<AuthState>()((set, get) => ({
  session: null,
  user: null,
  isLoading: false,
  isInitialized: false,
  error: null,

  initialize: () => {
    if (get().isInitialized) return;
    set({ isInitialized: true });
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user ?? null;
      setCurrentUserId(user?.id ?? null);
      set({ session: data.session, user });
      if (user) void syncOnSignIn(user.id);
    });

    supabase.auth.onAuthStateChange((event, session) => {
      const previousUserId = get().user?.id ?? null;
      setCurrentUserId(session?.user?.id ?? null);
      set({ session, user: session?.user ?? null });

      if (event === 'SIGNED_IN' && session?.user && previousUserId !== session.user.id) {
        void syncOnSignIn(session.user.id);
      }
    });
  },

  signUp: async (email, password) => {
    if (!supabase) return { error: 'Cloud sync is not configured yet.', needsEmailConfirmation: false };
    set({ isLoading: true, error: null });
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: AUTH_REDIRECT_URL },
    });
    set({ isLoading: false, error: error?.message ?? null });
    if (error) return { error: error.message, needsEmailConfirmation: false };
    const needsEmailConfirmation = !data.session;
    return { error: null, needsEmailConfirmation };
  },

  signIn: async (email, password) => {
    if (!supabase) return { error: 'Cloud sync is not configured yet.' };
    set({ isLoading: true, error: null });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    set({ isLoading: false, error: error?.message ?? null });
    return { error: error?.message ?? null };
  },

  signOut: async () => {
    if (!supabase) return;
    set({ isLoading: true });
    await supabase.auth.signOut();
    setCurrentUserId(null);
    set({ isLoading: false, session: null, user: null });
  },

  resetPassword: async (email) => {
    if (!supabase) return { error: 'Cloud sync is not configured yet.' };
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: AUTH_REDIRECT_URL,
    });
    return { error: error?.message ?? null };
  },

  clearError: () => set({ error: null }),
}));
