import { quranFoundationProvider } from './providers/quranFoundationProvider';
import type { AyahSearchHit, ContentAvailability, JuzMeta, Surah, SurahMeta } from './types';

/**
 * Quran content service. All ayah text comes from the live Quran Foundation
 * proxy. Local catalogs are metadata-only fallbacks used if the network is down.
 */
export interface QuranService {
  getSurahIndex(): Promise<SurahMeta[]>;
  getJuzIndex(): Promise<JuzMeta[]>;
  peekSurah(number: number): Surah | null;
  getCachedSurah(number: number): Promise<Surah | null>;
  getSurah(number: number): Promise<{ availability: ContentAvailability; surah: Surah | null }>;
  getVerse(
    surahNumber: number,
    ayahNumber: number
  ): Promise<{ availability: ContentAvailability; ayah: Surah['ayahs'][number] | null; surahName: string }>;
  searchSurahs(query: string): Promise<SurahMeta[]>;
  searchAyahs(query: string): Promise<AyahSearchHit[]>;
}

export const quranService: QuranService = {
  async getSurahIndex() {
    return quranFoundationProvider.getSurahIndex();
  },

  async getJuzIndex() {
    return quranFoundationProvider.getJuzIndex();
  },

  peekSurah(number) {
    return quranFoundationProvider.peekSurah(number);
  },

  async getCachedSurah(number) {
    return quranFoundationProvider.getCachedSurah(number);
  },

  async getSurah(number) {
    return quranFoundationProvider.getSurah(number);
  },

  async getVerse(surahNumber, ayahNumber) {
    return quranFoundationProvider.getVerse(surahNumber, ayahNumber);
  },

  async searchSurahs(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const surahs = await quranFoundationProvider.getSurahIndex();
    return surahs.filter(
      (s) =>
        s.nameTransliteration.toLowerCase().includes(q) ||
        s.nameTranslation.toLowerCase().includes(q) ||
        s.nameArabic.includes(query.trim()) ||
        String(s.number) === q
    );
  },

  async searchAyahs(query) {
    return quranFoundationProvider.searchAyahs(query);
  },
};
