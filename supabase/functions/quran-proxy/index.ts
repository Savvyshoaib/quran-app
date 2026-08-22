// Authenticated proxy for Quran Foundation Content API v4.
// Secrets stay on the server: QURAN_FOUNDATION_CLIENT_ID / SECRET / ENV.
// If those are missing or QF rejects the call, we fall back to the public
// Quran.com Content API (same v4 family) so the app can still show real text.

const TOKEN_URLS: Record<string, string> = {
  prelive: 'https://prelive-oauth2.quran.foundation/oauth2/token',
  production: 'https://oauth2.quran.foundation/oauth2/token',
};

const CONTENT_BASE_URLS: Record<string, string> = {
  prelive: 'https://apis-prelive.quran.foundation/content/api/v4',
  production: 'https://apis.quran.foundation/content/api/v4',
};

const QURAN_COM_BASE = 'https://api.quran.com/api/v4';

interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

let cachedToken: CachedToken | null = null;

async function getAccessToken(env: string, clientId: string, clientSecret: string): Promise<string> {
  if (cachedToken && cachedToken.expiresAt - 60_000 > Date.now()) {
    return cachedToken.accessToken;
  }

  const basicAuth = btoa(`${clientId}:${clientSecret}`);
  const response = await fetch(TOKEN_URLS[env], {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${basicAuth}`,
    },
    body: 'grant_type=client_credentials&scope=content',
  });

  if (!response.ok) {
    throw new Error(`Quran Foundation token request failed: ${response.status} ${await response.text()}`);
  }

  const data = await response.json();
  cachedToken = {
    accessToken: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
  };
  return cachedToken.accessToken;
}

function buildContentPath(resource: string, params: Record<string, string | number | undefined>): string {
  const q = (extra?: Record<string, string | number | undefined>) => {
    const merged = { ...params, ...extra };
    const search = new URLSearchParams();
    const pathOnlyKeys = [
      'chapterNumber',
      'verseKey',
      'chapterId',
      'recitationId',
      'tafsirId',
      'word_translation_language',
    ];
    for (const [key, value] of Object.entries(merged)) {
      if (value !== undefined && value !== '' && !pathOnlyKeys.includes(key)) {
        search.set(key, String(value));
      }
    }
    const qs = search.toString();
    return qs ? `?${qs}` : '';
  };

  switch (resource) {
    case 'chapters':
      return `/chapters${q()}`;
    case 'chapter':
      return `/chapters/${params.chapterId}${q()}`;
    case 'juzs':
      return `/juzs${q()}`;
    case 'versesByChapter':
      return `/verses/by_chapter/${params.chapterNumber}${q({
        words: 'true',
        word_fields: 'text_uthmani,transliteration,translation',
        translation_fields: 'text,language_name,resource_name',
        fields: 'text_uthmani,verse_key,verse_number',
        per_page: params.per_page ?? 50,
        page: params.page ?? 1,
        ...(params.word_translation_language ? { language: params.word_translation_language } : {}),
      })}`;
    case 'verseByKey':
      return `/verses/by_key/${params.verseKey}${q({
        words: 'true',
        word_fields: 'text_uthmani,transliteration,translation',
        translation_fields: 'text,language_name,resource_name',
        fields: 'text_uthmani,verse_key,verse_number',
      })}`;
    case 'search':
      return `/search${q({
        size: params.size ?? 20,
        page: params.page ?? 1,
        language: params.language ?? 'en',
      })}`;
    case 'translations':
      return `/resources/translations${q()}`;
    case 'tafsirs':
      return `/resources/tafsirs${q()}`;
    case 'tafsirByVerse':
      return `/tafsirs/${params.tafsirId}/by_ayah/${params.verseKey}${q()}`;
    case 'recitations':
      return `/resources/recitations${q()}`;
    case 'chapterRecitation':
      return `/chapter_recitations/${params.recitationId}/${params.chapterNumber}${q()}`;
    default:
      throw new Error(`Unknown resource: ${resource}`);
  }
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function fetchQuranCom(path: string): Promise<Response> {
  return fetch(`${QURAN_COM_BASE}${path}`, {
    headers: { Accept: 'application/json' },
  });
}

async function fetchUpstream(
  path: string,
  env: string,
  clientId: string | undefined,
  clientSecret: string | undefined
): Promise<Response> {
  if (clientId && clientSecret) {
    try {
      const accessToken = await getAccessToken(env, clientId, clientSecret);
      const response = await fetch(`${CONTENT_BASE_URLS[env]}${path}`, {
        headers: {
          'x-auth-token': accessToken,
          'x-client-id': clientId,
          Accept: 'application/json',
        },
      });
      if (response.ok || (response.status !== 401 && response.status !== 403 && response.status !== 503)) {
        return response;
      }
    } catch {
      // Fall through to the public content API so readers still get real text.
    }
  }

  return fetchQuranCom(path);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const clientId = Deno.env.get('QURAN_FOUNDATION_CLIENT_ID');
    const clientSecret = Deno.env.get('QURAN_FOUNDATION_CLIENT_SECRET');
    const env = Deno.env.get('QURAN_FOUNDATION_ENV') ?? 'production';

    const { resource, params = {} } = await req.json();
    if (typeof resource !== 'string') {
      return new Response(JSON.stringify({ error: 'invalid_request', message: '"resource" is required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const path = buildContentPath(resource, params);
    const upstreamResponse = await fetchUpstream(path, env, clientId, clientSecret);
    const body = await upstreamResponse.text();

    return new Response(body, {
      status: upstreamResponse.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'proxy_error', message: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
