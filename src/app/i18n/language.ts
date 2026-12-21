import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Locale, TranslationDictionary } from './i18n.model';
import {
  detectLocaleFromPath,
  LocalizedSection,
  routeFor,
  switchLocaleUrl
} from './localized-routes';
import { TRANSLATIONS_ES } from './translations.es';
import { TRANSLATIONS_EN } from './translations.en';

const STORAGE_KEY = 'angularidades-lang';

@Injectable({ providedIn: 'root' })
export class LanguageStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly _locale = signal<Locale>('es');
  readonly locale = this._locale.asReadonly();
  readonly t = computed<TranslationDictionary>(() =>
    this._locale() === 'en' ? TRANSLATIONS_EN : TRANSLATIONS_ES
  );

  detectPreferredLocale(): Locale {
    if (!this.isBrowser) return 'en';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'es' || saved === 'en') return saved;
    } catch {
      // Ignore storage access errors
    }
    const navLang = (
      typeof navigator !== 'undefined' ? (navigator.languages?.[0] ?? navigator.language ?? '') : ''
    ).toLowerCase();
    return navLang.startsWith('es') ? 'es' : 'en';
  }

  setLocale(next: Locale, persist = false): void {
    this._locale.set(next);
    this.document.documentElement.lang = next;
    if (this.isBrowser && persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
    }
  }

  syncFromPath(url: string): void {
    const detected = detectLocaleFromPath(url);
    if (detected) {
      this.setLocale(detected, false);
    }
  }

  oppositeLocale(): Locale {
    return this._locale() === 'es' ? 'en' : 'es';
  }

  routeFor(
    section: LocalizedSection,
    slug?: string,
    targetLocale: Locale = this._locale()
  ): string {
    return routeFor(section, slug, targetLocale);
  }

  switchLocaleUrl(currentUrl: string, targetLocale: Locale): string {
    return switchLocaleUrl(currentUrl, targetLocale);
  }
}
