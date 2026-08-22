import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { persistKey, zustandAsyncStorage } from './persist';

interface TasbihState {
  count: number;
  target: number;
  dhikr: string;
  increment: () => void;
  reset: () => void;
  setTarget: (target: number) => void;
  setDhikr: (dhikr: string) => void;
}

export const useTasbihStore = create<TasbihState>()(
  persist(
    (set, get) => ({
      count: 0,
      target: 33,
      dhikr: 'SubhanAllah',
      increment: () => set({ count: get().count + 1 }),
      reset: () => set({ count: 0 }),
      setTarget: (target) => set({ target }),
      setDhikr: (dhikr) => set({ dhikr, count: 0 }),
    }),
    {
      name: persistKey('tasbih'),
      storage: zustandAsyncStorage,
    }
  )
);
