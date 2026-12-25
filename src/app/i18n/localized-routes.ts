import { Locale } from './i18n.model';

export type LocalizedSection = 'home' | 'sponsorship' | 'about' | 'episode';

const ROUTES_BY_LOCALE: Record<Locale, Record<Exclude<LocalizedSection, 'episode'>, string>> = {
  es: {
    home: '/',
    sponsorship: '/patrocinio',
    about: '/acerca'
  },
  en: {
    home: '/en',
    sponsorship: '/en/sponsorship',
    about: '/en/about'
  }
};

export function detectLocaleFromPath(url: string): Locale {
  const clean = url.split('?')[0].split('#')[0];
  if (clean === '/en' || clean.startsWith('/en/')) return 'en';
  return 'es';
}

export function routeFor(
  section: LocalizedSection,
  slug: string | undefined,
  locale: Locale
): string {
  if (section === 'episode') {
    const prefix = locale === 'en' ? '/en/episodes' : '/episodios';
    return `${prefix}/${slug ?? ''}`;
  }
  return ROUTES_BY_LOCALE[locale][section];
}

export function switchLocaleUrl(currentUrl: string, targetLocale: Locale): string {
  const [pathPart, queryPart] = currentUrl.split('?');
  const clean = pathPart.split('#')[0].replace(/\/+$/, '') || '/';
  const query = queryPart ? `?${queryPart}` : '';

  const epMatch = clean.match(/^\/(?:episodios|en\/episodes)\/([^/]+)$/);
  if (epMatch) {
    return `${routeFor('episode', epMatch[1], targetLocale)}${query}`;
  }
  if (clean === '/patrocinio' || clean === '/en/sponsorship') {
    return `${routeFor('sponsorship', undefined, targetLocale)}${query}`;
  }
  if (clean === '/acerca' || clean === '/en/about') {
    return `${routeFor('about', undefined, targetLocale)}${query}`;
  }
  return `${routeFor('home', undefined, targetLocale)}${query}`;
}
