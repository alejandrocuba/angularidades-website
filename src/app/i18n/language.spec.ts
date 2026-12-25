import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { serializeJsonLd } from '../layout/seo-head';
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
    expect(store.routeFor('home', undefined, 'es')).toBe('/');
    expect(store.routeFor('home', undefined, 'en')).toBe('/en');
    expect(store.routeFor('episode', '01', 'es')).toBe('/episodios/01');
    expect(store.routeFor('episode', '01', 'en')).toBe('/en/episodes/01');
    expect(store.routeFor('sponsorship', undefined, 'es')).toBe('/patrocinio');
    expect(store.routeFor('sponsorship', undefined, 'en')).toBe('/en/sponsorship');
    expect(store.routeFor('about', undefined, 'es')).toBe('/acerca');
    expect(store.routeFor('about', undefined, 'en')).toBe('/en/about');
  });

  it('maps equivalent localized URLs when switching language', () => {
    expect(store.switchLocaleUrl('/episodios/01', 'en')).toBe('/en/episodes/01');
    expect(store.switchLocaleUrl('/en/episodes/87', 'es')).toBe('/episodios/87');
    expect(store.switchLocaleUrl('/patrocinio', 'en')).toBe('/en/sponsorship');
    expect(store.switchLocaleUrl('/en/about', 'es')).toBe('/acerca');
    expect(store.switchLocaleUrl('/en?location=Spain', 'es')).toBe('/?location=Spain');
    expect(store.switchLocaleUrl('/?location=Spain', 'en')).toBe('/en?location=Spain');
  });

  it('updates document.documentElement.lang when syncing from path', () => {
    store.syncFromPath('/en/about');
    expect(store.locale()).toBe('en');
    expect(doc.documentElement.lang).toBe('en');

    store.syncFromPath('/acerca');
    expect(store.locale()).toBe('es');
    expect(doc.documentElement.lang).toBe('es');
  });

  it('detects locale from URL paths', () => {
    expect(detectLocaleFromPath('/en')).toBe('en');
    expect(detectLocaleFromPath('/en/episodes/01')).toBe('en');
    expect(detectLocaleFromPath('/acerca')).toBe('es');
    expect(detectLocaleFromPath('/')).toBe('es');
  });

  it('escapes closing script sequences in serialized JSON-LD', () => {
    const serialized = serializeJsonLd({ description: 'Safe </script><script>alert(1)</script>' });
    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script>');
  });
});
