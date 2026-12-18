import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Locale, TranslationDictionary } from './i18n.model';
import { TRANSLATIONS_ES } from './translations.es';
import { TRANSLATIONS_EN } from './translations.en';

const STORAGE_KEY = 'angularidades-lang';

@Injectable({ providedIn: 'root' })
export class LanguageStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly locale = signal<Locale>('es');
  readonly t = computed<TranslationDictionary>(() =>
    this.locale() === 'en' ? TRANSLATIONS_EN : TRANSLATIONS_ES
  );

  detectPreferredLocale(): Locale {
    if (!this.isBrowser) return 'es';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'es' || saved === 'en') return saved;
    } catch {
      // Ignore storage access errors
    }
    const navLang = (typeof navigator !== 'undefined' ? navigator.language : 'es').toLowerCase();
    return navLang.startsWith('es') ? 'es' : 'en';
  }

  setLocale(next: Locale, persist = false): void {
    this.locale.set(next);
    if (this.isBrowser) {
      document.documentElement.lang = next;
      if (persist) {
        try {
          window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // Ignore storage access errors
        }
      }
    }
  }

  syncFromPath(url: string): void {
    const clean = url.split('?')[0].split('#')[0];
    if (clean === '/en' || clean.startsWith('/en/')) {
      this.setLocale('en', false);
    } else if (clean === '/es' || clean.startsWith('/es/')) {
      this.setLocale('es', false);
    }
  }

  oppositeLocale(): Locale {
    return this.locale() === 'es' ? 'en' : 'es';
  }

  routeFor(
    section: 'home' | 'cli' | 'sponsorship' | 'about' | 'episode',
    slug?: string,
    targetLocale: Locale = this.locale()
  ): string {
    if (targetLocale === 'en') {
      switch (section) {
        case 'home':
          return '/en';
        case 'cli':
          return '/en/cli';
        case 'sponsorship':
          return '/en/sponsorship';
        case 'about':
          return '/en/about';
        case 'episode':
          return `/en/episodes/${slug ?? ''}`;
      }
    }

    switch (section) {
      case 'home':
        return '/es';
      case 'cli':
        return '/es/cli';
      case 'sponsorship':
        return '/es/patrocinio';
      case 'about':
        return '/es/acerca';
      case 'episode':
        return `/es/episodios/${slug ?? ''}`;
    }
  }

  switchLocaleUrl(currentUrl: string, targetLocale: Locale): string {
    const [pathPart, queryPart] = currentUrl.split('?');
    const clean = pathPart.split('#')[0].replace(/\/+$/, '') || '/';
    const query = queryPart ? `?${queryPart}` : '';

    const epMatch = clean.match(/^\/(?:es\/episodios|en\/episodes)\/([^/]+)$/);
    if (epMatch) {
      return `${this.routeFor('episode', epMatch[1], targetLocale)}${query}`;
    }
    if (clean === '/es/cli' || clean === '/en/cli') {
      return `${this.routeFor('cli', undefined, targetLocale)}${query}`;
    }
    if (clean === '/es/patrocinio' || clean === '/en/sponsorship') {
      return `${this.routeFor('sponsorship', undefined, targetLocale)}${query}`;
    }
    if (clean === '/es/acerca' || clean === '/en/about') {
      return `${this.routeFor('about', undefined, targetLocale)}${query}`;
    }
    return `${this.routeFor('home', undefined, targetLocale)}${query}`;
  }
}
