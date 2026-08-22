import { create } from 'zustand';
import { audioPlayerService, getAyahAudioUrl } from '../services/audio/audioService';
import type { RepeatMode } from './prefsStore';

export interface NowPlaying {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  totalAyahs: number;
}

interface AudioState {
  nowPlaying: NowPlaying | null;
  activeReciterId: string | null;
  isPlaying: boolean;
  isLoading: boolean;
  isBuffering: boolean;
  positionMillis: number;
  durationMillis: number;
  playbackRate: number;
  repeatMode: RepeatMode;
  error: string | null;

  playAyah: (target: NowPlaying, reciterId: string) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  seekTo: (millis: number) => Promise<void>;
  setPlaybackRate: (rate: number) => Promise<void>;
  setRepeatMode: (mode: RepeatMode) => void;
  next: (reciterId: string) => Promise<void>;
  previous: (reciterId: string) => Promise<void>;
  stop: () => Promise<void>;
}

export const useAudioStore = create<AudioState>()((set, get) => ({
  nowPlaying: null,
  activeReciterId: null,
  isPlaying: false,
  isLoading: false,
  isBuffering: false,
  positionMillis: 0,
  durationMillis: 0,
  playbackRate: 1,
  repeatMode: 'off',
  error: null,

  playAyah: async (target, reciterId) => {
    set({ isLoading: true, error: null, nowPlaying: target, activeReciterId: reciterId });
    try {
      await audioPlayerService.configure();
      const url = getAyahAudioUrl(reciterId, target.surahNumber, target.ayahNumber);
      await audioPlayerService.play(url, (status) => {
        if (!status.isLoaded) return;
        set({
          isPlaying: status.playing,
          isBuffering: status.isBuffering,
          positionMillis: (status.currentTime ?? 0) * 1000,
          durationMillis: (status.duration ?? 0) * 1000,
        });
        if (status.didJustFinish) {
          const { repeatMode, playAyah: playAyahAgain } = get();
          if (repeatMode === 'ayah') {
            void audioPlayerService.seekTo(0).then(() => audioPlayerService.resume());
            return;
          }

          // Auto-advance through the Surah ("play a complete Surah").
          const isLastAyah = target.ayahNumber >= target.totalAyahs;
          if (!isLastAyah) {
            void playAyahAgain({ ...target, ayahNumber: target.ayahNumber + 1 }, reciterId);
          } else if (repeatMode === 'surah') {
            void playAyahAgain({ ...target, ayahNumber: 1 }, reciterId);
          } else {
            set({ isPlaying: false });
          }
        }
      });
      set({ isLoading: false, isPlaying: true });
    } catch (e) {
      set({ isLoading: false, error: 'Unable to play audio right now.' });
    }
  },

  togglePlayPause: async () => {
    const { isPlaying } = get();
    if (isPlaying) {
      await audioPlayerService.pause();
      set({ isPlaying: false });
    } else {
      await audioPlayerService.resume();
      set({ isPlaying: true });
    }
  },

  seekTo: async (millis) => {
    await audioPlayerService.seekTo(millis);
    set({ positionMillis: millis });
  },

  setPlaybackRate: async (rate) => {
    await audioPlayerService.setRate(rate);
    set({ playbackRate: rate });
  },

  setRepeatMode: (repeatMode) => set({ repeatMode }),

  next: async (reciterId) => {
    const { nowPlaying, playAyah } = get();
    if (!nowPlaying || nowPlaying.ayahNumber >= nowPlaying.totalAyahs) return;
    await playAyah({ ...nowPlaying, ayahNumber: nowPlaying.ayahNumber + 1 }, reciterId);
  },

  previous: async (reciterId) => {
    const { nowPlaying, playAyah } = get();
    if (!nowPlaying || nowPlaying.ayahNumber <= 1) return;
    await playAyah({ ...nowPlaying, ayahNumber: nowPlaying.ayahNumber - 1 }, reciterId);
  },

  stop: async () => {
    await audioPlayerService.unload();
    set({ isPlaying: false, nowPlaying: null, activeReciterId: null, positionMillis: 0, durationMillis: 0 });
  },
}));
