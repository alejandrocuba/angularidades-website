import { Locale } from './i18n.model';

export type LocalizedSection = 'home' | 'cli' | 'sponsorship' | 'about' | 'episode';

const ROUTES_BY_LOCALE: Record<Locale, Record<Exclude<LocalizedSection, 'episode'>, string>> = {
  es: {
    home: '/es',
    cli: '/es/cli',
    sponsorship: '/es/patrocinio',
    about: '/es/acerca'
  },
  en: {
    home: '/en',
    cli: '/en/cli',
    sponsorship: '/en/sponsorship',
    about: '/en/about'
  }
};

export function detectLocaleFromPath(url: string): Locale | null {
  const clean = url.split('?')[0].split('#')[0];
  if (clean === '/en' || clean.startsWith('/en/')) return 'en';
  if (clean === '/es' || clean.startsWith('/es/')) return 'es';
  return null;
}

export function routeFor(
  section: LocalizedSection,
  slug: string | undefined,
  locale: Locale
): string {
  if (section === 'episode') {
    const prefix = locale === 'en' ? '/en/episodes' : '/es/episodios';
    return `${prefix}/${slug ?? ''}`;
  }
  return ROUTES_BY_LOCALE[locale][section];
}

export function switchLocaleUrl(currentUrl: string, targetLocale: Locale): string {
  const [pathPart, queryPart] = currentUrl.split('?');
  const clean = pathPart.split('#')[0].replace(/\/+$/, '') || '/';
  const query = queryPart ? `?${queryPart}` : '';

  const epMatch = clean.match(/^\/(?:es\/episodios|en\/episodes)\/([^/]+)$/);
  if (epMatch) {
    return `${routeFor('episode', epMatch[1], targetLocale)}${query}`;
  }
  if (clean === '/es/cli' || clean === '/en/cli') {
    return `${routeFor('cli', undefined, targetLocale)}${query}`;
  }
  if (clean === '/es/patrocinio' || clean === '/en/sponsorship') {
    return `${routeFor('sponsorship', undefined, targetLocale)}${query}`;
  }
  if (clean === '/es/acerca' || clean === '/en/about') {
    return `${routeFor('about', undefined, targetLocale)}${query}`;
  }
  return `${routeFor('home', undefined, targetLocale)}${query}`;
}
