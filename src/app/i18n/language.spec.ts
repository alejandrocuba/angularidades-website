import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageStore } from './language';
import { detectLocaleFromPath } from './localized-routes';

describe('LanguageStore', () => {
  let store: LanguageStore;
  let doc: Document;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(LanguageStore);
    doc = TestBed.inject(DOCUMENT);
  });

  it('generates localized route paths for ES and EN', () => {
    expect(store.routeFor('home', undefined, 'es')).toBe('/es');
    expect(store.routeFor('home', undefined, 'en')).toBe('/en');
    expect(store.routeFor('episode', '01', 'es')).toBe('/es/episodios/01');
    expect(store.routeFor('episode', '01', 'en')).toBe('/en/episodes/01');
    expect(store.routeFor('sponsorship', undefined, 'es')).toBe('/es/patrocinio');
    expect(store.routeFor('sponsorship', undefined, 'en')).toBe('/en/sponsorship');
    expect(store.routeFor('about', undefined, 'es')).toBe('/es/acerca');
    expect(store.routeFor('about', undefined, 'en')).toBe('/en/about');
  });

  it('maps equivalent localized URLs when switching language', () => {
    expect(store.switchLocaleUrl('/es/episodios/01', 'en')).toBe('/en/episodes/01');
    expect(store.switchLocaleUrl('/en/episodes/87', 'es')).toBe('/es/episodios/87');
    expect(store.switchLocaleUrl('/es/patrocinio', 'en')).toBe('/en/sponsorship');
    expect(store.switchLocaleUrl('/en/about', 'es')).toBe('/es/acerca');
    expect(store.switchLocaleUrl('/es/cli', 'en')).toBe('/en/cli');
    expect(store.switchLocaleUrl('/en?location=Spain', 'es')).toBe('/es?location=Spain');
  });

  it('updates document.documentElement.lang when syncing from path', () => {
    store.syncFromPath('/en/about');
    expect(store.locale()).toBe('en');
    expect(doc.documentElement.lang).toBe('en');

    store.syncFromPath('/es/acerca');
    expect(store.locale()).toBe('es');
    expect(doc.documentElement.lang).toBe('es');
  });

  it('detects locale from URL paths', () => {
    expect(detectLocaleFromPath('/en')).toBe('en');
    expect(detectLocaleFromPath('/en/episodes/01')).toBe('en');
    expect(detectLocaleFromPath('/es/cli')).toBe('es');
    expect(detectLocaleFromPath('/')).toBeNull();
  });

  it('defaults to es without auto-switching and respects explicit saved preference', () => {
    window.localStorage.removeItem('lang');
    const langSpy = vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    const langsSpy = vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US']);
    expect(store.detectPreferredLocale()).toBe('es');
    expect(store.isBrowserEnglish()).toBe(true);

    langsSpy.mockReturnValue(['es-ES']);
    expect(store.detectPreferredLocale()).toBe('es');
    expect(store.isBrowserEnglish()).toBe(false);

    window.localStorage.setItem('lang', 'en');
    expect(store.detectPreferredLocale()).toBe('en');

    langSpy.mockRestore();
    langsSpy.mockRestore();
    window.localStorage.removeItem('lang');
  });
});
