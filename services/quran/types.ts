export type RevelationType = 'Meccan' | 'Medinan';

export interface SurahMeta {
  number: number;
  nameArabic: string;
  nameTransliteration: string;
  nameTranslation: string;
  ayahCount: number;
  revelationType: RevelationType;
}

/** A single word/token within an Ayah, for word-by-word reading mode. */
export interface Word {
  position: number;
  textUthmani: string;
  transliteration?: string;
  translationEn?: string;
  translationUr?: string;
  audioUrl?: string;
}

export interface Ayah {
  surahNumber: number;
  ayahNumber: number;
  arabic: string;
  /** English translation (Sahih International). Kept as `translation` for existing callers. */
  translation: string;
  translationEn?: string;
  translationUr?: string;
  translationSource: string;
  /** true for the ayah-1 Bismillah convention used in most Surahs */
  isBismillah?: boolean;
  /** Present only when a word-by-word source (Quran Foundation) is connected. */
  words?: Word[];
}

export interface Surah extends SurahMeta {
  ayahs: Ayah[];
}

export interface JuzMeta {
  number: number;
  startSurah: number;
  startAyah: number;
  startSurahName: string;
}

export type ContentAvailability = 'available' | 'not-connected';

export interface TafsirSourceRef {
  name: string;
  author?: string;
  language: string;
}

export interface TafsirEntry {
  surahNumber: number;
  ayahNumber: number;
  text: string;
  source: TafsirSourceRef;
  /** Citations/references backing the Tafsir text, when the source provides them. */
  references?: string[];
}

export interface AyahSearchHit {
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  arabic: string;
  translation: string;
}
