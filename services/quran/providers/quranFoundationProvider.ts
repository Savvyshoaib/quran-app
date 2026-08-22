import AsyncStorage from '@react-native-async-storage/async-storage';
import { isSupabaseConfigured, supabase } from '../../supabase/client';
import { getSurahMeta as getCatalogSurahMeta, surahIndex as catalogSurahIndex } from '../mock/surahIndex';
import type {
  Ayah,
  AyahSearchHit,
  ContentAvailability,
  JuzMeta,
  Surah,
  SurahMeta,
  TafsirEntry,
  Word,
} from '../types';

/**
 * Live Quran Foundation Content API provider, routed through `quran-proxy`.
 * Every public method degrades to `not-connected` / empty on failure and
 * never fabricates Quran or Tafsir text.
 */

const DEFAULT_EN_TRANSLATION_ID = 20;
const DEFAULT_UR_TRANSLATION_ID = 234;
const VERSES_PER_PAGE = 50;
const CHAPTERS_CACHE_KEY = 'quranapp:qf-chapters';
const JUZS_CACHE_KEY = 'quranapp:qf-juzs';
const TAFSIRS_CACHE_KEY = 'quranapp:qf-tafsirs-list';
const TRANSLATION_IDS_CACHE_KEY = 'quranapp:qf-translation-ids';

const memorySurahs = new Map<number, Surah>();

interface TranslationIds {
  en: number;
  ur: number;
}

async function callProxy<T = unknown>(
  resource: string,
  params: Record<string, string | number> = {}
): Promise<T | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const { data, error } = await supabase.functions.invoke('quran-proxy', {
      body: { resource, params },
    });
    if (error) return null;
    if (data && typeof data === 'object' && 'error' in (data as Record<string, unknown>)) {
      return null;
    }
    return data as T;
  } catch {
    return null;
  }
}

const surahCacheKey = (n: number, ids: TranslationIds) => `quranapp:qf-surah:${n}:t${ids.en}-${ids.ur}`;
const legacySurahCacheKey = (n: number) => `quranapp:qf-surah:${n}`;

function peekSurah(number: number): Surah | null {
  return memorySurahs.get(number) ?? null;
}

function rememberSurah(surah: Surah) {
  memorySurahs.set(surah.number, surah);
}

async function resolveTranslationIds(): Promise<TranslationIds> {
  const cached = await readJson<TranslationIds>(TRANSLATION_IDS_CACHE_KEY);
  if (cached?.en && cached?.ur) return cached;

  const raw = await callProxy<{
    translations?: { id?: number; name?: string; author_name?: string; language_name?: string; slug?: string }[];
  }>('translations');
  const list = raw?.translations ?? [];
  const en =
    list.find((t) => t.id === DEFAULT_EN_TRANSLATION_ID)?.id ??
    list.find((t) => /sahih international/i.test(`${t.name ?? ''} ${t.slug ?? ''}`))?.id ??
    DEFAULT_EN_TRANSLATION_ID;
  const ur =
    list.find((t) => /jalandh/i.test(`${t.name ?? ''} ${t.author_name ?? ''} ${t.slug ?? ''}`))?.id ??
    list.find((t) => t.id === DEFAULT_UR_TRANSLATION_ID)?.id ??
    list.find((t) => t.id === 67)?.id ??
    list.find((t) => /urdu/i.test(t.language_name ?? ''))?.id ??
    DEFAULT_UR_TRANSLATION_ID;

  const ids = { en: Number(en), ur: Number(ur) };
  await writeJson(TRANSLATION_IDS_CACHE_KEY, ids);
  return ids;
}

function translationParam(ids: TranslationIds): string {
  return `${ids.en},${ids.ur}`;
}

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Best-effort cache only.
  }
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]*>/g, '').trim();
}

function toRevelationType(place?: string): SurahMeta['revelationType'] {
  return place?.toLowerCase().startsWith('mad') ? 'Medinan' : 'Meccan';
}

// ---------------------------------------------------------------------------
// Raw API shapes
// ---------------------------------------------------------------------------

interface RawChapter {
  id?: number;
  name_arabic?: string;
  name_simple?: string;
  name_complex?: string;
  verses_count?: number;
  revelation_place?: string;
  translated_name?: { name?: string };
}

interface RawChaptersResponse {
  chapters?: RawChapter[];
}

interface RawJuz {
  juz_number?: number;
  verse_mapping?: Record<string, string>;
}

interface RawJuzsResponse {
  juzs?: RawJuz[];
}

interface RawWord {
  position?: number;
  text_uthmani?: string;
  text?: string;
  char_type_name?: string;
  transliteration?: { text?: string } | string;
  translation?: { text?: string } | string;
  audio_url?: string;
}

interface RawVerse {
  verse_number?: number;
  verse_key?: string;
  text_uthmani?: string;
  words?: RawWord[];
  translations?: { text?: string; resource_id?: number; resource_name?: string }[];
}

interface RawVersesResponse {
  verses?: RawVerse[];
  verse?: RawVerse;
  pagination?: { current_page?: number; next_page?: number | null; total_pages?: number };
}

interface RawSearchResult {
  verse_key?: string;
  text?: string;
  highlighted?: string;
  translations?: { text?: string; name?: string }[];
}

interface RawSearchResponse {
  search?: { results?: RawSearchResult[] };
  results?: RawSearchResult[];
}

function extractNestedText(value: { text?: string } | string | undefined): string | undefined {
  if (!value) return undefined;
  return typeof value === 'string' ? value : value.text;
}

function mapChapter(raw: RawChapter): SurahMeta | null {
  if (typeof raw.id !== 'number') return null;
  return {
    number: raw.id,
    nameArabic: raw.name_arabic ?? '',
    nameTransliteration: raw.name_simple ?? raw.name_complex ?? `Surah ${raw.id}`,
    nameTranslation: raw.translated_name?.name ?? '',
    ayahCount: raw.verses_count ?? 0,
    revelationType: toRevelationType(raw.revelation_place),
  };
}

function pickTranslation(
  translations: RawVerse['translations'],
  resourceId: number
): { text?: string; resource_name?: string } | undefined {
  return translations?.find((t) => t.resource_id === resourceId);
}

function mapVerse(raw: RawVerse, surahNumber: number, ids?: TranslationIds): Ayah | null {
  const ayahNumber = raw.verse_number ?? Number(String(raw.verse_key ?? '').split(':')[1]);
  if (!Number.isFinite(ayahNumber) || ayahNumber < 1) return null;

  const words: Word[] | undefined = Array.isArray(raw.words)
    ? raw.words
        .filter((w) => !w.char_type_name || w.char_type_name === 'word')
        .map((w, i) => {
          const position = w.position ?? i + 1;
          return {
            position,
            textUthmani: w.text_uthmani ?? w.text ?? '',
            transliteration: extractNestedText(w.transliteration),
            translationEn: extractNestedText(w.translation),
            audioUrl: w.audio_url,
          };
        })
    : undefined;

  const arabic =
    raw.text_uthmani ?? (words && words.length > 0 ? words.map((w) => w.textUthmani).join(' ') : '');
  const en = ids ? pickTranslation(raw.translations, ids.en) : raw.translations?.[0];
  const ur =
    (ids ? pickTranslation(raw.translations, ids.ur) : undefined) ??
    raw.translations?.find((t) => /urdu|jalandh/i.test(t.resource_name ?? ''));
  const translationEn = en?.text ? stripHtml(en.text) : raw.translations?.[0]?.text ? stripHtml(raw.translations[0].text) : '';
  const translationUr = ur?.text ? stripHtml(ur.text) : undefined;

  return {
    surahNumber,
    ayahNumber,
    arabic,
    translation: translationEn,
    translationEn,
    translationUr,
    translationSource: en?.resource_name ?? raw.translations?.[0]?.resource_name ?? 'Quran Foundation',
    isBismillah: false,
    words: words && words.length > 0 ? words : undefined,
  };
}

async function getSurahIndex(): Promise<SurahMeta[]> {
  const cached = await readJson<SurahMeta[]>(CHAPTERS_CACHE_KEY);
  if (cached?.length) return cached;

  const raw = await callProxy<RawChaptersResponse>('chapters');
  const chapters = Array.isArray(raw?.chapters) ? raw.chapters.map(mapChapter).filter((c): c is SurahMeta => Boolean(c)) : [];
  if (chapters.length > 0) {
    await writeJson(CHAPTERS_CACHE_KEY, chapters);
    return chapters;
  }
  return catalogSurahIndex;
}

function resolveSurahMeta(number: number, live?: SurahMeta[]): SurahMeta | undefined {
  return live?.find((s) => s.number === number) ?? getCatalogSurahMeta(number);
}

async function getJuzIndex(surahs?: SurahMeta[]): Promise<JuzMeta[]> {
  const cached = await readJson<JuzMeta[]>(JUZS_CACHE_KEY);
  if (cached?.length) return cached;

  const raw = await callProxy<RawJuzsResponse>('juzs');
  const index = surahs ?? (await getSurahIndex());
  const seen = new Set<number>();
  const juzs = (raw?.juzs ?? [])
    .map((juz): JuzMeta | null => {
      const number = juz.juz_number;
      const mapping = juz.verse_mapping ?? {};
      const firstSurah = Object.keys(mapping)
        .map(Number)
        .filter((n) => Number.isFinite(n))
        .sort((a, b) => a - b)[0];
      if (!number || !firstSurah || seen.has(number)) return null;
      seen.add(number);
      const range = mapping[String(firstSurah)] ?? '1';
      const startAyah = Number(String(range).split('-')[0]) || 1;
      return {
        number,
        startSurah: firstSurah,
        startAyah,
        startSurahName: resolveSurahMeta(firstSurah, index)?.nameTransliteration ?? `Surah ${firstSurah}`,
      };
    })
    .filter((j): j is JuzMeta => Boolean(j));

  if (juzs.length > 0) {
    await writeJson(JUZS_CACHE_KEY, juzs);
    return juzs;
  }

  const { juzIndex } = await import('../mock/juzIndex');
  return juzIndex;
}

async function fetchAllChapterVerses(chapterNumber: number, ids: TranslationIds): Promise<Ayah[]> {
  const ayahs: Ayah[] = [];
  let page = 1;

  while (page <= 30) {
    const raw = await callProxy<RawVersesResponse>('versesByChapter', {
      chapterNumber,
      translations: translationParam(ids),
      per_page: VERSES_PER_PAGE,
      page,
    });
    if (!raw || !Array.isArray(raw.verses) || raw.verses.length === 0) break;

    for (const verse of raw.verses) {
      const mapped = mapVerse(verse, chapterNumber, ids);
      if (mapped) ayahs.push(mapped);
    }

    const next = raw.pagination?.next_page;
    if (typeof next === 'number' && next > page) {
      page = next;
      continue;
    }
    if (!raw.pagination && raw.verses.length >= VERSES_PER_PAGE) {
      page += 1;
      continue;
    }
    break;
  }

  return ayahs;
}

function hasUrdu(surah: Surah): boolean {
  return surah.ayahs.some((ayah) => Boolean(ayah.translationUr));
}

async function getCachedSurah(number: number): Promise<Surah | null> {
  const memory = peekSurah(number);
  if (memory?.ayahs?.length) return memory;

  const ids = await resolveTranslationIds();
  const cached = await readJson<Surah>(surahCacheKey(number, ids));
  if (cached?.ayahs?.length) {
    rememberSurah(cached);
    return cached;
  }
  return null;
}

async function getSurah(number: number): Promise<{ availability: ContentAvailability; surah: Surah | null }> {
  const index = await getSurahIndex();
  const meta = resolveSurahMeta(number, index);
  if (!meta) return { availability: 'not-connected', surah: null };

  const ids = await resolveTranslationIds();
  const memory = peekSurah(number);
  if (memory?.ayahs?.length && hasUrdu(memory)) {
    return { availability: 'available', surah: memory };
  }

  const cached = await readJson<Surah>(surahCacheKey(number, ids));
  if (cached?.ayahs?.length) {
    rememberSurah(cached);
    return { availability: 'available', surah: cached };
  }

  const ayahs = await fetchAllChapterVerses(number, ids);
  if (ayahs.length === 0) {
    const legacy = await readJson<Surah>(legacySurahCacheKey(number));
    if (legacy?.ayahs?.length) {
      rememberSurah(legacy);
      return { availability: 'available', surah: legacy };
    }
    return { availability: 'not-connected', surah: null };
  }

  const surah: Surah = { ...meta, ayahs };
  rememberSurah(surah);
  await writeJson(surahCacheKey(number, ids), surah);
  return { availability: 'available', surah };
}

async function getVerse(
  surahNumber: number,
  ayahNumber: number
): Promise<{ availability: ContentAvailability; ayah: Ayah | null; surahName: string }> {
  const index = await getSurahIndex();
  const meta = resolveSurahMeta(surahNumber, index);
  const surahName = meta?.nameTransliteration ?? `Surah ${surahNumber}`;

  const ids = await resolveTranslationIds();
  const cached = peekSurah(surahNumber) ?? (await readJson<Surah>(surahCacheKey(surahNumber, ids)));
  const fromCache = cached?.ayahs.find((a) => a.ayahNumber === ayahNumber);
  if (fromCache) {
    if (cached) rememberSurah(cached);
    return { availability: 'available', ayah: fromCache, surahName };
  }

  const raw = await callProxy<RawVersesResponse>('verseByKey', {
    verseKey: `${surahNumber}:${ayahNumber}`,
    translations: translationParam(ids),
  });
  const verse = raw?.verse ?? raw?.verses?.[0];
  const ayah = verse ? mapVerse(verse, surahNumber, ids) : null;
  if (!ayah) return { availability: 'not-connected', ayah: null, surahName };
  return { availability: 'available', ayah, surahName };
}

async function searchAyahs(query: string): Promise<AyahSearchHit[]> {
  const q = query.trim();
  if (!q) return [];

  const raw = await callProxy<RawSearchResponse>('search', { q, size: 20, page: 1, language: 'en' });
  const results = raw?.search?.results ?? raw?.results ?? [];
  if (!Array.isArray(results) || results.length === 0) return [];

  const index = await getSurahIndex();
  return results
    .map((hit): AyahSearchHit | null => {
      const [surahPart, ayahPart] = String(hit.verse_key ?? '').split(':');
      const surahNumber = Number(surahPart);
      const ayahNumber = Number(ayahPart);
      if (!Number.isFinite(surahNumber) || !Number.isFinite(ayahNumber)) return null;
      return {
        surahNumber,
        ayahNumber,
        surahName: resolveSurahMeta(surahNumber, index)?.nameTransliteration ?? `Surah ${surahNumber}`,
        arabic: hit.text ? stripHtml(hit.text) : '',
        translation: hit.translations?.[0]?.text ? stripHtml(hit.translations[0].text) : stripHtml(hit.highlighted ?? ''),
      };
    })
    .filter((hit): hit is AyahSearchHit => Boolean(hit));
}

// ---------------------------------------------------------------------------
// Tafsir
// ---------------------------------------------------------------------------

interface RawTafsirsListResponse {
  tafsirs?: { id?: number | string; name?: string; author_name?: string; slug?: string; language_name?: string }[];
}

const TAFSIR_SOURCE_MATCHERS: Record<string, RegExp> = {
  'ibn-kathir': /kathir/i,
  saadi: /sa.?di/i,
};

async function resolveTafsirResourceId(sourceId: string): Promise<string | number | null> {
  const matcher = TAFSIR_SOURCE_MATCHERS[sourceId];
  if (!matcher) return null;

  let list = (await readJson<RawTafsirsListResponse>(TAFSIRS_CACHE_KEY))?.tafsirs;

  if (!list) {
    const fetched = await callProxy<RawTafsirsListResponse | RawTafsirsListResponse['tafsirs']>('tafsirs');
    if (!fetched) return null;
    list = Array.isArray(fetched) ? fetched : fetched.tafsirs;
    if (list) await writeJson(TAFSIRS_CACHE_KEY, { tafsirs: list });
  }

  const match = list?.find((t) => matcher.test(`${t.name ?? ''} ${t.author_name ?? ''} ${t.slug ?? ''}`));
  return match?.id ?? null;
}

interface RawTafsirByVerseResponse {
  tafsir?: { text?: string; references?: unknown[] };
}

async function getTafsir(
  surahNumber: number,
  ayahNumber: number,
  sourceId: string,
  sourceMeta: { name: string; author?: string; language: string }
): Promise<{ availability: ContentAvailability; entry: TafsirEntry | null }> {
  const tafsirId = await resolveTafsirResourceId(sourceId);
  if (tafsirId === null) return { availability: 'not-connected', entry: null };

  const raw = await callProxy<RawTafsirByVerseResponse>('tafsirByVerse', {
    tafsirId,
    verseKey: `${surahNumber}:${ayahNumber}`,
  });
  const text = raw?.tafsir?.text;
  if (!text) return { availability: 'not-connected', entry: null };

  const rawReferences = raw.tafsir?.references;
  const references = Array.isArray(rawReferences)
    ? rawReferences.filter((r): r is string => typeof r === 'string')
    : [];

  return {
    availability: 'available',
    entry: {
      surahNumber,
      ayahNumber,
      text: stripHtml(text),
      source: sourceMeta,
      references: references.length > 0 ? references : undefined,
    },
  };
}

export const quranFoundationProvider = {
  getSurahIndex,
  getJuzIndex,
  peekSurah,
  getCachedSurah,
  getSurah,
  getVerse,
  searchAyahs,
  getTafsir,
};
