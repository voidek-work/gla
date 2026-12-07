import { ru } from '../i18n/ru';
import { ka } from '../i18n/ka';
import { en } from '../i18n/en';
import type { Lang } from '../lib/types';

export const SUPPORTED_LANGS: Lang[] = ['ru', 'ka', 'en'];

const DICTIONARIES = { ru, ka, en } as const;

export type Dictionary = (typeof DICTIONARIES)[Lang];

export function isSupportedLang(val: string | undefined): val is Lang {
  return val === 'ru' || val === 'ka' || val === 'en';
}

export function getDict(lang: Lang) {
  return DICTIONARIES[lang] || DICTIONARIES.ru;
}

export function getLocalizedPath(lang: Lang, subPath = ''): string {
  const clean = subPath.replace(/^\/+|\/+$/g, '');
  return clean ? '/' + lang + '/' + clean + '/' : '/' + lang + '/';
}

export function getAlternateUrls(subPath = ''): Array<{ lang: Lang | 'x-default'; href: string }> {
  const base = 'https://sto-batumi.ge';
  return [
    { lang: 'ru', href: base + getLocalizedPath('ru', subPath) },
    { lang: 'ka', href: base + getLocalizedPath('ka', subPath) },
    { lang: 'en', href: base + getLocalizedPath('en', subPath) },
    { lang: 'x-default', href: base + getLocalizedPath('ru', subPath) },
  ];
}
