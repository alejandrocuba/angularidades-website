import { inject, Injectable, InjectionToken } from '@angular/core';
import episodesData from '../../content/episodes.yaml';
import { Episode, EpisodesCatalog, GlobeLocationCluster } from './episode.model';
import { findTopicByLabel, matchesEpisodeTopic, TOPIC_FILTERS } from './episode-topics';

export { findTopicByLabel, TOPIC_FILTERS, type TopicFilter } from './episode-topics';

const VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

const DATE_FORMATTERS: Record<'es' | 'en', Intl.DateTimeFormat> = {
  es: new Intl.DateTimeFormat('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  }),
  en: new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  })
};

function loadCatalog(): Episode[] {
  const catalog = episodesData as EpisodesCatalog | null;
  if (!catalog?.episodes || !Array.isArray(catalog.episodes)) {
    return [];
  }
  return [...catalog.episodes].sort((a, b) => b.number - a.number);
}

export const ALL_EPISODES: Episode[] = loadCatalog();

export const EPISODES_CATALOG = new InjectionToken<readonly Episode[]>('EPISODES_CATALOG', {
  providedIn: 'root',
  factory: () => ALL_EPISODES
});

export interface CatalogStats {
  episodeCount: number;
  guestCount: number;
  countryCount: number;
}

@Injectable({ providedIn: 'root' })
export class EpisodesRepository {
  private readonly episodes = inject(EPISODES_CATALOG);

  all(): readonly Episode[] {
    return this.episodes;
  }

  bySlug(slug: string): Episode | undefined {
    return getEpisodeBySlug(slug, this.episodes);
  }

  adjacent(slug: string): { previous: Episode | null; next: Episode | null } {
    return getAdjacentEpisodes(slug, this.episodes);
  }

  locationClusters(): GlobeLocationCluster[] {
    return buildLocationClusters(this.episodes);
  }

  stats(): CatalogStats {
    return getCatalogStats(this.episodes);
  }

  firstEpisode(): Episode | undefined {
    return this.episodes[this.episodes.length - 1];
  }

  firstPublishedAt(fallback = '2023-08-13'): string {
    return this.episodes[this.episodes.length - 1]?.publishedAt || fallback;
  }
}

export function isValidYoutubeVideoId(videoId: string): boolean {
  return VIDEO_ID_PATTERN.test(videoId.trim());
}

export function buildYoutubeThumbnailUrl(
  videoId: string,
  variant: 'maxresdefault' | 'sddefault' | 'hqdefault' = 'maxresdefault'
): string | null {
  const id = videoId.trim();
  if (!VIDEO_ID_PATTERN.test(id)) return null;
  return `https://i.ytimg.com/vi/${id}/${variant}.jpg`;
}

export function buildYoutubeEmbedUrl(videoId: string): string | null {
  const id = videoId.trim();
  if (!VIDEO_ID_PATTERN.test(id)) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function getEpisodeBySlug(
  slug: string,
  episodes: readonly Episode[] = ALL_EPISODES
): Episode | undefined {
  const normalized = slug.trim();
  return episodes.find((ep) => ep.slug === normalized || String(ep.number) === normalized);
}

export function getAdjacentEpisodes(
  slug: string,
  episodes: readonly Episode[] = ALL_EPISODES
): { previous: Episode | null; next: Episode | null } {
  const idx = episodes.findIndex((ep) => ep.slug === slug);
  if (idx === -1) return { previous: null, next: null };
  return {
    previous: idx < episodes.length - 1 ? episodes[idx + 1] : null,
    next: idx > 0 ? episodes[idx - 1] : null
  };
}

export function filterEpisodes(
  episodes: readonly Episode[],
  query: string,
  locationFilter: string | null,
  topicId: string | null = null
): Episode[] {
  const q = normalizeSearchText(query);
  const loc = locationFilter ? normalizeSearchText(locationFilter) : null;
  const explicitTopic = topicId ? (TOPIC_FILTERS.find((t) => t.id === topicId) ?? null) : null;
  const queryTopic = !explicitTopic && q ? findTopicByLabel(q, normalizeSearchText) : null;
  const topic = explicitTopic ?? queryTopic;

  return episodes.filter((ep) => {
    if (loc) {
      const hasLocation = ep.locations.some(
        (l) => normalizeSearchText(l.country) === loc || normalizeSearchText(l.city ?? '') === loc
      );
      if (!hasLocation) return false;
    }

    if (topic && !matchesEpisodeTopic(ep, topic, normalizeSearchText)) {
      return false;
    }

    if (!q || queryTopic) return true;

    const haystack = normalizeSearchText(
      [
        `#${ep.number}`,
        ep.slug,
        ep.title,
        ep.titleEn ?? '',
        ep.description,
        ...ep.guests,
        ...ep.locations.flatMap((l) => [l.country, l.city ?? ''])
      ].join(' ')
    );

    return haystack.includes(q);
  });
}

export function pickRandomEpisode(
  episodes: readonly Episode[],
  excludeSlug?: string
): Episode | null {
  if (episodes.length === 0) return null;
  if (episodes.length === 1) return episodes[0];
  const pool = excludeSlug ? episodes.filter((ep) => ep.slug !== excludeSlug) : episodes;
  const source = pool.length > 0 ? pool : episodes;
  return source[Math.floor(Math.random() * source.length)];
}

export function buildLocationClusters(episodes: readonly Episode[]): GlobeLocationCluster[] {
  const map = new Map<string, GlobeLocationCluster>();

  for (const ep of episodes) {
    for (const loc of ep.locations) {
      const key = loc.inPerson
        ? `event:${loc.city ?? loc.country}`
        : `${loc.country}:${loc.city ?? ''}`;
      const locGuests = loc.guests && loc.guests.length > 0 ? loc.guests : ep.guests;
      const existing = map.get(key);
      if (existing) {
        if (!existing.episodes.some((item) => item.slug === ep.slug)) {
          existing.episodes.push(ep);
        }
        if (loc.event && !existing.event) {
          existing.event = loc.event;
        }
        for (const guest of locGuests) {
          if (!existing.guests.includes(guest)) {
            existing.guests.push(guest);
          }
        }
      } else {
        map.set(key, {
          key,
          country: loc.country,
          city: loc.city,
          lat: loc.lat,
          lng: loc.lng,
          ...(loc.inPerson ? { inPerson: true } : {}),
          ...(loc.event ? { event: loc.event } : {}),
          guests: [...locGuests],
          episodes: [ep]
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (Boolean(a.inPerson) !== Boolean(b.inPerson)) {
      return a.inPerson ? 1 : -1;
    }
    return b.episodes.length - a.episodes.length;
  });
}

export function getCatalogStats(episodes: readonly Episode[]): CatalogStats {
  const guests = new Set<string>();
  const countries = new Set<string>();

  for (const ep of episodes) {
    for (const guest of ep.guests) {
      const trimmed = guest.trim();
      if (trimmed) guests.add(trimmed);
    }
    for (const loc of ep.locations) {
      const trimmed = loc.country.trim();
      if (trimmed) countries.add(trimmed);
    }
  }

  return {
    episodeCount: episodes.length,
    guestCount: guests.size,
    countryCount: countries.size
  };
}

export function formatEpisodeTitle(title: string): string {
  const withoutSuffix = title.split(/\s+[–—-]\s+/)[0].trim();
  const thanksMatch = withoutSuffix.match(/^(.+?)\s+(?:thanks to|gracias a)\s+.+$/i);
  if (thanksMatch) {
    return thanksMatch[1].trim();
  }
  const guestMatch = withoutSuffix.match(/^(.+?)\s+(?:with|con)\s+.+$/i);
  return guestMatch ? guestMatch[1].trim() : withoutSuffix;
}

export function formatEpisodeDate(isoDate: string, locale: 'es' | 'en'): string {
  if (!isoDate) return '';
  const date = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return DATE_FORMATTERS[locale].format(date);
}
