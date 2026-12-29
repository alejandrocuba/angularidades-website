import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { isAlias, parse as parseYaml, parseDocument, visit } from 'yaml';

interface RawLocation {
  country?: unknown;
  city?: unknown;
  lat?: unknown;
  lng?: unknown;
  inPerson?: unknown;
  event?: unknown;
}

interface RawEpisode {
  number?: unknown;
  slug?: unknown;
  videoId?: unknown;
  publishedAt?: unknown;
  recordedAt?: unknown;
  locations?: RawLocation[];
}

const EPISODES_YAML_PATH = path.resolve(process.cwd(), 'src/content/episodes.yaml');
const rawYaml = fs.readFileSync(EPISODES_YAML_PATH, 'utf8');

function normalizeKeyPart(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .trim()
    .toLowerCase();
}

describe('episodes.yaml catalog integrity', () => {
  it('contains zero YAML anchors or aliases', () => {
    const doc = parseDocument(rawYaml);
    const aliases: string[] = [];
    const anchors: string[] = [];

    visit(doc, {
      Node(_key, node) {
        if (isAlias(node)) {
          aliases.push(String(node.source));
        } else if (node && typeof node === 'object' && 'anchor' in node && node.anchor) {
          anchors.push(String(node.anchor));
        }
      }
    });

    expect(anchors, `Unexpected YAML anchors: ${anchors.join(', ')}`).toEqual([]);
    expect(aliases, `Unexpected YAML aliases: ${aliases.join(', ')}`).toEqual([]);
  });

  it('enforces unique episode numbers/slugs, valid IDs/dates, and consistent locations', () => {
    const parsed = parseYaml(rawYaml) as { episodes?: RawEpisode[] } | null;
    const episodes = parsed?.episodes ?? [];
    expect(episodes.length).toBeGreaterThan(0);

    const seenNumbers = new Set<number>();
    const seenSlugs = new Set<string>();
    const canonicalPlaces = new Map<
      string,
      { country: string; city: string; lat: number; lng: number }
    >();

    for (const ep of episodes) {
      expect(typeof ep.number).toBe('number');
      const epNumber = ep.number as number;
      expect(seenNumbers.has(epNumber), `Duplicate episode number ${epNumber}`).toBe(false);
      seenNumbers.add(epNumber);

      expect(typeof ep.slug).toBe('string');
      const slug = String(ep.slug).trim();
      expect(slug.length).toBeGreaterThan(0);
      expect(seenSlugs.has(slug), `Duplicate slug ${slug}`).toBe(false);
      seenSlugs.add(slug);

      expect(String(ep.videoId ?? '')).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(String(ep.publishedAt ?? '')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (ep.recordedAt !== undefined && ep.recordedAt !== '') {
        expect(String(ep.recordedAt)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }

      const locations = Array.isArray(ep.locations) ? ep.locations : [];
      for (const loc of locations) {
        const country = String(loc.country ?? '').trim();
        const city = String(loc.city ?? '').trim();
        expect(country.length, `Missing country on episode #${epNumber}`).toBeGreaterThan(0);

        expect(typeof loc.lat).toBe('number');
        expect(typeof loc.lng).toBe('number');
        const lat = loc.lat as number;
        const lng = loc.lng as number;
        expect(lat).toBeGreaterThanOrEqual(-90);
        expect(lat).toBeLessThanOrEqual(90);
        expect(lng).toBeGreaterThanOrEqual(-180);
        expect(lng).toBeLessThanOrEqual(180);

        if (loc.inPerson === true) {
          expect(
            String(loc.event ?? '').trim().length,
            `inPerson location on episode #${epNumber} must define event`
          ).toBeGreaterThan(0);
        }

        const placeKey = `${normalizeKeyPart(country)}::${normalizeKeyPart(city)}`;
        const existing = canonicalPlaces.get(placeKey);
        if (!existing) {
          canonicalPlaces.set(placeKey, { country, city, lat, lng });
        } else {
          expect(country, `Country spelling drift for ${placeKey} on #${epNumber}`).toBe(
            existing.country
          );
          expect(city, `City spelling drift for ${placeKey} on #${epNumber}`).toBe(existing.city);
          expect(lat, `Latitude drift for ${placeKey} on #${epNumber}`).toBe(existing.lat);
          expect(lng, `Longitude drift for ${placeKey} on #${epNumber}`).toBe(existing.lng);
        }
      }
    }
  });
});
