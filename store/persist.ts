import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type PersistOptions } from 'zustand/middleware';

/**
 * Single shared AsyncStorage persistence layer for all Zustand stores
 * (spec §33: "dedicated persistence layer", no scattered AsyncStorage calls
 * inside components). Every persisted store should use this helper.
 */
const STORAGE_PREFIX = 'quranapp:';

export const zustandAsyncStorage = createJSONStorage(() => AsyncStorage);

export function persistKey(name: string) {
  return `${STORAGE_PREFIX}${name}`;
}

/** Wait until a persisted Zustand store has finished rehydrating from AsyncStorage. */
export function waitForPersistHydration(store: {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (fn: () => void) => () => void;
  };
}): Promise<void> {
  if (store.persist.hasHydrated()) return Promise.resolve();
  return new Promise((resolve) => {
    const unsub = store.persist.onFinishHydration(() => {
      unsub();
      resolve();
    });
  });
}

export type PersistedOptions<T> = PersistOptions<T>;
