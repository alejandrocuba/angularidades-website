import { describe, expect, it } from 'vitest';
import { Episode } from './episode.model';
import {
  ALL_EPISODES,
  buildLocationClusters,
  buildYoutubeEmbedUrl,
  buildYoutubeThumbnailUrl,
  filterEpisodes,
  formatEpisodeTitle,
  getAdjacentEpisodes,
  getCatalogStats,
  getEpisodeBySlug,
  pickRandomEpisode
} from './episodes';

const FIXTURE_EPISODES: Episode[] = [
  {
    number: 3,
    slug: '03',
    videoId: 'dQw4w9WgXcQ',
    title: 'Señales en Angular',
    titleEn: 'Signals in Angular',
    publishedAt: '2025-02-01',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    spotifyUrl: '',
    guests: ['Ana Pérez'],
    locations: [{ country: 'España', city: 'Madrid', lat: 40.4168, lng: -3.7038 }],
    description: 'Conversación sobre reactividad granular.'
  },
  {
    number: 2,
    slug: '02',
    videoId: 'jNQXAC9IVRw',
    title: 'Arquitectura Frontend',
    publishedAt: '2025-01-15',
    youtubeUrl: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
    spotifyUrl: '',
    guests: ['Ana Pérez', 'Luis Gómez'],
    locations: [{ country: 'España', city: 'Barcelona', lat: 41.3874, lng: 2.1686 }],
    description: 'Patrones escalables.'
  },
  {
    number: 1,
    slug: '01',
    videoId: 'M7lc1UVf-VE',
    title: 'Primer episodio',
    publishedAt: '2024-12-01',
    youtubeUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
    spotifyUrl: '',
    guests: ['Carlos Ruiz'],
    locations: [{ country: 'Colombia', city: 'Bogotá', lat: 4.711, lng: -74.0721 }],
    description: 'Inicio del podcast.'
  }
];

describe('episodes data selectors', () => {
  it('loads synced catalog sorted descending by episode number', () => {
    expect(ALL_EPISODES.length).toBeGreaterThan(0);
    expect(ALL_EPISODES[0].number).toBeGreaterThanOrEqual(
      ALL_EPISODES[ALL_EPISODES.length - 1].number
    );
  });

  it('finds episodes by zero-padded slug or raw number', () => {
    const ep = getEpisodeBySlug('01', FIXTURE_EPISODES);
    expect(ep).toBeDefined();
    expect(ep?.number).toBe(1);
    expect(getEpisodeBySlug('1', FIXTURE_EPISODES)?.slug).toBe('01');
  });

  it('filters episodes accent-insensitively across title, guests, and locations', () => {
    const byNum = filterEpisodes(FIXTURE_EPISODES, '#3', null);
    expect(byNum.map((e) => e.slug)).toEqual(['03']);

    const byDiacritic = filterEpisodes(FIXTURE_EPISODES, 'senales', null);
    expect(byDiacritic.map((e) => e.slug)).toEqual(['03']);

    const byLocation = filterEpisodes(FIXTURE_EPISODES, '', 'espana');
    expect(byLocation.map((e) => e.slug)).toEqual(['03', '02']);

    const byTopic = filterEpisodes(FIXTURE_EPISODES, '', null, 'architecture');
    expect(byTopic.map((e) => e.slug)).toEqual(['02']);

    const byTopicAndQuery = filterEpisodes(FIXTURE_EPISODES, 'Ana', null, 'signals');
    expect(byTopicAndQuery.map((e) => e.slug)).toEqual(['03']);

    const releaseEpisodes: Episode[] = [
      { ...FIXTURE_EPISODES[0], title: "What's New in Angular 22.3" },
      { ...FIXTURE_EPISODES[1], title: 'Lo nuevo de Angular 21' },
      { ...FIXTURE_EPISODES[2], title: 'Primer episodio' }
    ];
    const byReleases = filterEpisodes(releaseEpisodes, '', null, 'releases');
    expect(byReleases.map((e) => e.slug)).toEqual(['03', '02']);
  });

  it('computes adjacent previous and next episodes accurately', () => {
    const newest = getAdjacentEpisodes('03', FIXTURE_EPISODES);
    expect(newest.next).toBeNull();
    expect(newest.previous?.slug).toBe('02');

    const middle = getAdjacentEpisodes('02', FIXTURE_EPISODES);
    expect(middle.next?.slug).toBe('03');
    expect(middle.previous?.slug).toBe('01');
  });

  it('picks a random episode avoiding immediate repeat when possible', () => {
    const picked = pickRandomEpisode(FIXTURE_EPISODES, '03');
    expect(picked).not.toBeNull();
    expect(picked?.slug).not.toBe('03');
  });

  it('aggregates city-level location clusters without duplicate or leaked guests', () => {
    const clusters = buildLocationClusters(FIXTURE_EPISODES);
    expect(clusters).toHaveLength(3);
    const madrid = clusters.find((c) => c.city === 'Madrid');
    const barcelona = clusters.find((c) => c.city === 'Barcelona');
    expect(madrid?.guests).toEqual(['Ana Pérez']);
    expect(barcelona?.guests).toEqual(['Ana Pérez', 'Luis Gómez']);

    const multiLocation: Episode[] = [
      {
        ...FIXTURE_EPISODES[0],
        guests: ['Invitado A', 'Invitado B'],
        locations: [
          {
            country: 'México',
            city: 'Monterrey',
            lat: 25.68,
            lng: -100.31,
            guests: ['Invitado A']
          },
          { country: 'España', city: 'Barcelona', lat: 41.38, lng: 2.16, guests: ['Invitado B'] }
        ]
      }
    ];
    const multiClusters = buildLocationClusters(multiLocation);
    expect(multiClusters.find((c) => c.city === 'Monterrey')?.guests).toEqual(['Invitado A']);
    expect(multiClusters.find((c) => c.city === 'Barcelona')?.guests).toEqual(['Invitado B']);
  });

  it('computes unique guest and country stats', () => {
    expect(getCatalogStats(FIXTURE_EPISODES)).toEqual({
      episodeCount: 3,
      guestCount: 3,
      countryCount: 2
    });
  });

  it('validates YouTube video IDs for thumbnails and embeds', () => {
    expect(buildYoutubeThumbnailUrl('dQw4w9WgXcQ', 'hqdefault')).toBe(
      'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg'
    );
    expect(buildYoutubeEmbedUrl('dQw4w9WgXcQ')).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0'
    );
    expect(buildYoutubeThumbnailUrl('../bad-id')).toBeNull();
    expect(buildYoutubeEmbedUrl('javascript:alert(1)')).toBeNull();
  });

  it('truncates episode titles after suffix and guest phrases', () => {
    expect(formatEpisodeTitle('From Vision to Product with Alex Villibord - Episode 86')).toBe(
      'From Vision to Product'
    );
    expect(formatEpisodeTitle('Forms with GolemUI thanks to Raúl Jiménez - Episode 82')).toBe(
      'Forms with GolemUI'
    );
    expect(formatEpisodeTitle('Signal Forms con Arcadio Quintero - Angularidades #75')).toBe(
      'Signal Forms'
    );
    expect(
      formatEpisodeTitle('The Future of Angular and AI with Mark Thompson – Episode #71')
    ).toBe('The Future of Angular and AI');
    expect(formatEpisodeTitle('Standalone Episode Title')).toBe('Standalone Episode Title');
  });
});
