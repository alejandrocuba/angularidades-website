import { describe, expect, it } from 'vitest';
import enTranslations from '../../i18n/en.json';
import { serializeJsonLd } from '../layout/seo-head';
import {
  alternateLocalePath,
  detectLocaleFromPath,
  localePath,
  stripLocalePrefix
} from './locale-routes';

describe('locale-routes', () => {
  it('generates localized route paths for ES and EN', () => {
    expect(localePath('/', 'es')).toBe('/');
    expect(localePath('/', 'en')).toBe('/en');
    expect(localePath('/episodes/01', 'es')).toBe('/episodes/01');
    expect(localePath('/episodes/01', 'en')).toBe('/en/episodes/01');
    expect(localePath('/sponsorship', 'es')).toBe('/sponsorship');
    expect(localePath('/sponsorship', 'en')).toBe('/en/sponsorship');
    expect(localePath('/about', 'es')).toBe('/about');
    expect(localePath('/about', 'en')).toBe('/en/about');
  });

  it('strips locale prefixes cleanly', () => {
    expect(stripLocalePrefix('/')).toBe('/');
    expect(stripLocalePrefix('/es')).toBe('/');
    expect(stripLocalePrefix('/en')).toBe('/');
    expect(stripLocalePrefix('/en/about')).toBe('/about');
    expect(stripLocalePrefix('/es/episodes/87')).toBe('/episodes/87');
    expect(stripLocalePrefix('/about')).toBe('/about');
  });

  it('maps equivalent localized URLs when switching language', () => {
    expect(alternateLocalePath('/episodes/01', 'en')).toBe('/en/episodes/01');
    expect(alternateLocalePath('/en/episodes/87', 'es')).toBe('/episodes/87');
    expect(alternateLocalePath('/es/sponsorship', 'en')).toBe('/en/sponsorship');
    expect(alternateLocalePath('/en/about', 'es')).toBe('/about');
    expect(alternateLocalePath('/en?location=Spain', 'es')).toBe('/?location=Spain');
    expect(alternateLocalePath('/?location=Spain', 'en')).toBe('/en?location=Spain');
  });

  it('detects locale from URL paths', () => {
    expect(detectLocaleFromPath('/en')).toBe('en');
    expect(detectLocaleFromPath('/en/episodes/01')).toBe('en');
    expect(detectLocaleFromPath('/about')).toBe('es');
    expect(detectLocaleFromPath('/')).toBe('es');
  });

  it('ships valid English translation dictionary', () => {
    expect(typeof enTranslations.archiveHeroTitle).toBe('string');
    expect(enTranslations.archiveHeroTitle.length).toBeGreaterThan(0);
    expect(Object.keys(enTranslations).length).toBeGreaterThan(50);
  });

  it('escapes closing script sequences in serialized JSON-LD', () => {
    const serialized = serializeJsonLd({ description: 'Safe </script><script>alert(1)</script>' });
    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script>');
  });
});
