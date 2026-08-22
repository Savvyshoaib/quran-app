import { quranFoundationProvider } from '../quran/providers/quranFoundationProvider';
import type { TafsirEntry } from '../quran/types';

export interface TafsirSource {
  id: string;
  name: string;
  author: string;
  language: string;
}

/** Known structured Tafsir sources the app is prepared to display. */
export const tafsirSources: TafsirSource[] = [
  { id: 'ibn-kathir', name: 'Tafsir Ibn Kathir', author: 'Ibn Kathir', language: 'en' },
  { id: 'saadi', name: "Tafsir as-Sa'di", author: "Abd al-Rahman as-Sa'di", language: 'en' },
];

export interface TafsirService {
  getTafsir(
    surahNumber: number,
    ayahNumber: number,
    sourceId: string
  ): Promise<{ availability: 'available' | 'not-connected'; entry: TafsirEntry | null }>;
}

/**
 * Tries the live Quran Foundation provider first (see
 * services/quran/providers/quranFoundationProvider.ts); falls back to the
 * original "not-connected" behavior on any failure — missing credentials,
 * network error, or an unrecognized source id — so no Tafsir text is ever
 * fabricated (spec §17/§37).
 */
export const tafsirService: TafsirService = {
  async getTafsir(surahNumber, ayahNumber, sourceId) {
    const source = tafsirSources.find((s) => s.id === sourceId);
    if (source) {
      const live = await quranFoundationProvider.getTafsir(surahNumber, ayahNumber, sourceId, source);
      if (live.availability === 'available' && live.entry) {
        return live;
      }
    }
    return { availability: 'not-connected', entry: null };
  },
};

export type { TafsirEntry };
