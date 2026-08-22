import type { Ayah } from './types';
import type { TranslationLanguage } from '../../store/prefsStore';

export function ayahEnglish(ayah: Ayah): string {
  return ayah.translationEn ?? ayah.translation ?? '';
}

export function ayahUrdu(ayah: Ayah): string {
  return ayah.translationUr ?? '';
}

export function ayahShareText(ayah: Ayah, language: TranslationLanguage): string {
  const parts = [ayah.arabic];
  if (language !== 'ur-jalandhry') {
    const en = ayahEnglish(ayah);
    if (en) parts.push(en);
  }
  if (language !== 'en-sahih') {
    const ur = ayahUrdu(ayah);
    if (ur) parts.push(ur);
  }
  return parts.join('\n\n');
}
