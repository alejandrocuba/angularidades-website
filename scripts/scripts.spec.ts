import { describe, expect, it } from 'vitest';
import {
  buildFeedXml,
  buildSitemapXml,
  cleanEpisodeTitle,
  escapeXml,
  formatDuration
} from './generate-syndication.mjs';
import {
  detectLocationsFromDescription,
  parseEpisodeNumber,
  serializeEpisodesYaml
} from './sync-episodes.mjs';

describe('sync-episodes helpers', () => {
  it('parses episode numbers from #N and Episodio N titles', () => {
    expect(parseEpisodeNumber('Lo nuevo de Angular 22.3 - Angularidades #87')).toBe(87);
    expect(parseEpisodeNumber('Episodio 12 sobre RxJS')).toBe(12);
    expect(parseEpisodeNumber('Charla sin número')).toBeNull();
  });

  it('resolves non-capital cities without duplicating country capital fallback', () => {
    const barcelona = detectLocationsFromDescription('Grabado desde Barcelona, España.');
    expect(barcelona).toEqual([
      { country: 'España', city: 'Barcelona', lat: 41.3874, lng: 2.1686 }
    ]);

    const monterrey = detectLocationsFromDescription('Conversamos desde Monterrey, México.');
    expect(monterrey).toEqual([
      { country: 'México', city: 'Monterrey', lat: 25.6866, lng: -100.3161 }
    ]);
  });

  it('serializes identical locations without YAML anchors or aliases', () => {
    const sharedLocations = [{ country: 'España', city: 'Madrid', lat: 40.4168, lng: -3.7038 }];
    const yaml = serializeEpisodesYaml([
      {
        number: 2,
        slug: '02',
        videoId: 'abcdefghijk',
        title: 'Ep 2',
        publishedAt: '2026-01-02',
        youtubeUrl: 'https://www.youtube.com/watch?v=abcdefghijk',
        spotifyUrl: '',
        guests: [],
        locations: sharedLocations,
        description: ''
      },
      {
        number: 1,
        slug: '01',
        videoId: '12345678901',
        title: 'Ep 1',
        publishedAt: '2026-01-01',
        youtubeUrl: 'https://www.youtube.com/watch?v=12345678901',
        spotifyUrl: '',
        guests: [],
        locations: sharedLocations,
        description: ''
      }
    ]);

    expect(yaml).not.toMatch(/[&*]a\d+/);
  });
});

describe('generate-syndication helpers', () => {
  it('escapes XML special characters and cleans episode titles', () => {
    expect(escapeXml(`A & B <"test"> '1'`)).toBe(
      'A &amp; B &lt;&quot;test&quot;&gt; &apos;1&apos;'
    );
    expect(cleanEpisodeTitle('Signals en Angular - Angularidades #87')).toBe('Signals en Angular');
    expect(formatDuration(3665)).toBe('1:01:05');
    expect(formatDuration(125)).toBe('2:05');
  });

  it('builds valid sitemap and RSS feed XML', () => {
    const episodes = [
      {
        number: 87,
        slug: '87',
        title: 'Signals & Forms - Angularidades #87',
        publishedAt: '2026-11-20',
        durationSeconds: 2136,
        description: 'Episodio sobre Signals.'
      }
    ];

    const sitemap = buildSitemapXml(episodes, '2026-11-20');
    expect(sitemap).toContain('<loc>https://angularidades.com/episodios/87</loc>');

    const feed = buildFeedXml(episodes, '2026-11-20');
    expect(feed).toContain('<title>#87 · Signals &amp; Forms</title>');
    expect(feed).toContain('<itunes:duration>35:36</itunes:duration>');
  });
});
