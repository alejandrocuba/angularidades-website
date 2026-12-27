import { injectLocale } from '@analogjs/router/tokens';

export type AppLocale = 'es' | 'en';

export function injectAppLocale(): AppLocale {
  try {
    return injectLocale() === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

export function detectLocaleFromPath(url: string): AppLocale {
  const clean = url.split('?')[0].split('#')[0];
  if (clean === '/en' || clean.startsWith('/en/')) return 'en';
  return 'es';
}

export function stripLocalePrefix(url: string): string {
  const pathOnly = url.split('?')[0].split('#')[0];
  const segments = pathOnly.split('/').filter(Boolean);
  if (segments.length > 0 && (segments[0] === 'es' || segments[0] === 'en')) {
    segments.shift();
  }
  return segments.length === 0 ? '/' : `/${segments.join('/')}`;
}

export function localePath(path: string, locale: AppLocale): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const clean = normalized === '/' ? '/' : normalized.replace(/\/+$/, '');
  if (locale === 'en') {
    return clean === '/' ? '/en' : `/en${clean}`;
  }
  return clean;
}

export function alternateLocalePath(url: string, targetLocale: AppLocale): string {
  const [, queryAndHash = ''] = url.split(/(?=[?#])/);
  const basePath = stripLocalePrefix(url);
  return `${localePath(basePath, targetLocale)}${queryAndHash}`;
}
