// Supabase Edge Function: scaffold for future AI-powered Islamic/Quran
// features ("Ask about this Ayah", reflection prompts, etc.).
//
// No AI provider is wired up yet — per product decision, this stays a
// stub until a provider (e.g. Anthropic) is chosen. When it is, only the
// body of the try block below needs to change to call the provider's API
// with a key from `Deno.env.get(...)` (a Supabase secret, never shipped in
// the app). The response contract (`{ answer, isAiGenerated, disclaimer }`)
// is already what the client expects — see services/ai/aiAssistantService.ts.
//
// Deploy: supabase functions deploy ai-assistant

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { question, surahNumber, ayahNumber } = await req.json();

    if (typeof question !== 'string' || !question.trim()) {
      return new Response(JSON.stringify({ error: 'invalid_request', message: '"question" is required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // TODO(ai-provider): once a provider is chosen, replace this stub with
    // a real call, keeping the provider API key as a Supabase secret. Never
    // present the result as Quranic text, translation, or Tafsir — always
    // keep it visually and structurally separate (see AiAnswerCard).
    return new Response(
      JSON.stringify({
        answer: null,
        isAiGenerated: true,
        available: false,
        disclaimer:
          'AI-powered answers are not enabled yet in this build. This feature is scaffolded and ready to connect to an AI provider without any app changes.',
        context: { surahNumber: surahNumber ?? null, ayahNumber: ayahNumber ?? null },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'ai_assistant_error', message: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
