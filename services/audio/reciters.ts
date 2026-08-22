export interface Reciter {
  id: string;
  name: string;
  origin: string;
  style?: string;
  /** everyayah.com folder slug used to build per-ayah audio URLs */
  audioFolder: string;
}

/**
 * Real, well-known Quran reciters, served from everyayah.com's public
 * per-ayah recitation CDN (no API key required). Folder slugs are
 * reconstructed from the provider's long-standing public directory
 * naming convention — if a specific reciter's audio 404s in practice,
 * double check its slug against https://everyayah.com/data/ and correct
 * it here; this never affects Quran text/translation correctness, only
 * audio availability, and playback failures already surface through
 * audioStore's existing error state.
 *
 * Once Quran Foundation credentials are configured, the recitations list
 * can additionally be enriched/replaced from their `resources/recitations`
 * endpoint via quran-proxy.
 */
export const reciters: Reciter[] = [
  { id: 'alafasy', name: 'Mishary Rashid Al-Afasy', origin: 'Kuwait', audioFolder: 'Alafasy_128kbps' },
  { id: 'abdulbasit-murattal', name: 'Abdul Basit Abdus Samad', origin: 'Egypt', style: 'Murattal', audioFolder: 'Abdul_Basit_Murattal_192kbps' },
  { id: 'abdulbasit-mujawwad', name: 'Abdul Basit Abdus Samad', origin: 'Egypt', style: 'Mujawwad', audioFolder: 'Abdul_Basit_Mujawwad_128kbps' },
  { id: 'husary', name: 'Mahmoud Khalil Al-Husary', origin: 'Egypt', audioFolder: 'Husary_128kbps' },
  { id: 'minshawy-murattal', name: 'Mohamed Siddiq Al-Minshawi', origin: 'Egypt', style: 'Murattal', audioFolder: 'Minshawy_Murattal_128kbps' },
  { id: 'minshawy-mujawwad', name: 'Mohamed Siddiq Al-Minshawi', origin: 'Egypt', style: 'Mujawwad', audioFolder: 'Minshawy_Mujawwad_192kbps' },
  { id: 'hudhaify', name: 'Ali Al-Hudhaify', origin: 'Saudi Arabia', audioFolder: 'Hudhaify_128kbps' },
  { id: 'shuraym', name: 'Saud Al-Shuraim', origin: 'Saudi Arabia', audioFolder: 'Saood_ash-Shuraym_128kbps' },
  { id: 'sudais', name: 'Abdul Rahman Al-Sudais', origin: 'Saudi Arabia', audioFolder: 'Abdurrahmaan_As-Sudais_192kbps' },
  { id: 'muaiqly', name: 'Maher Al Muaiqly', origin: 'Saudi Arabia', audioFolder: 'MaherAlMuaiqly128kbps' },
  { id: 'ghamadi', name: 'Saad Al-Ghamdi', origin: 'Saudi Arabia', audioFolder: 'Ghamadi_40kbps' },
  { id: 'dossari', name: 'Yasser Al-Dosari', origin: 'Saudi Arabia', audioFolder: 'Yasser_Ad-Dussary_128kbps' },
];

export const DEFAULT_RECITER_ID = 'alafasy';

export function getReciter(id: string): Reciter {
  return reciters.find((r) => r.id === id) ?? reciters[0];
}
