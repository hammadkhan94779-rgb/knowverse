// Minimal i18n dictionary foundation (P2 Multi-language Readiness)
// English is complete; additional locales can be registered cleanly without changing components.

export type LocaleCode = 'en';

export interface LocaleInfo {
  code: LocaleCode;
  label: string;
  status: 'complete';
}

export const SUPPORTED_LOCALES: LocaleInfo[] = [
  { code: 'en', label: 'English', status: 'complete' },
];

const en = {
  brand: 'Knowverse',
  heroTitle: 'Everything is connected. Discover how.',
  heroExplore: 'Explore the Universe',
  heroDiscover: 'Discover Something',
  navUniverse: 'Universe',
  navDomains: 'Domains',
  navPaths: 'Learning Paths',
  navTimeline: 'Timeline',
  navDiscover: 'Discover',
  navSaved: 'Saved',
  searchPlaceholder: 'Search Knowverse...',
  localFirstNotice: 'Local-first mode — bookmarks, notes, and progress stay in your browser.',
} as const;

export type TranslationKey = keyof typeof en;

const dictionaries: Record<LocaleCode, Record<TranslationKey, string>> = { en };

export function t(key: TranslationKey, locale: LocaleCode = 'en'): string {
  return dictionaries[locale]?.[key] ?? dictionaries.en[key];
}
