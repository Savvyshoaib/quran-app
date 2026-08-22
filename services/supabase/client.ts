import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

/**
 * Supabase client for optional auth/sync (spec §21/§22): cloud bookmarks,
 * reading-progress sync, preferences sync. The app is fully usable
 * offline/local-only without it — see store/authStore.ts and
 * services/sync/syncService.ts for how signed-in sync layers on top.
 *
 * Requires EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY (see
 * .env.example). The service-role key must NEVER be used here — it only
 * ever belongs in Supabase Edge Function secrets.
 */
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// Supabase's client doesn't know when the app is foregrounded/backgrounded on
// native platforms, so auto token refresh has to be driven manually — this is
// the pattern from Supabase's own React Native guide.
if (supabase) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      void supabase.auth.startAutoRefresh();
    } else {
      void supabase.auth.stopAutoRefresh();
    }
  });
}
