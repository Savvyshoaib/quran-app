import { supabase } from '../supabase/client';

export interface AiAssistantResponse {
  answer: string | null;
  isAiGenerated: true;
  available: boolean;
  disclaimer: string;
  context: { surahNumber: number | null; ayahNumber: number | null };
}

export interface AskAyahParams {
  question: string;
  surahNumber?: number;
  ayahNumber?: number;
}

/**
 * Calls the `ai-assistant` Edge Function (services/ai — kept separate from
 * services/quran and services/tafsir on purpose: AI output must never be
 * confused with authoritative Quran text, translation, or Tafsir). No
 * provider is wired up yet, so `available` is currently always false; the
 * UI should render `disclaimer` rather than treat this as a real answer.
 */
export async function askAboutAyah(params: AskAyahParams): Promise<AiAssistantResponse> {
  if (!supabase) {
    return {
      answer: null,
      isAiGenerated: true,
      available: false,
      disclaimer: 'AI features require the app to be connected to Supabase first.',
      context: { surahNumber: params.surahNumber ?? null, ayahNumber: params.ayahNumber ?? null },
    };
  }

  const { data, error } = await supabase.functions.invoke<AiAssistantResponse>('ai-assistant', {
    body: params,
  });

  if (error || !data) {
    return {
      answer: null,
      isAiGenerated: true,
      available: false,
      disclaimer: 'Unable to reach the AI assistant right now.',
      context: { surahNumber: params.surahNumber ?? null, ayahNumber: params.ayahNumber ?? null },
    };
  }

  return data;
}
