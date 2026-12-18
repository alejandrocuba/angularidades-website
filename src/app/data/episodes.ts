import episodesData from '../../content/episodes.yaml';
import { Episode, EpisodesCatalog, GlobeLocationCluster } from './episode.model';

function loadCatalog(): Episode[] {
  const catalog = episodesData as EpisodesCatalog | null;
  if (!catalog?.episodes || !Array.isArray(catalog.episodes)) {
    return [];
  }
  return [...catalog.episodes].sort((a, b) => b.number - a.number);
}

export const ALL_EPISODES: Episode[] = loadCatalog();

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function getEpisodeBySlug(
  slug: string,
  episodes: Episode[] = ALL_EPISODES
): Episode | undefined {
  const normalized = slug.trim();
  return episodes.find((ep) => ep.slug === normalized || String(ep.number) === normalized);
}

export function getAdjacentEpisodes(
  slug: string,
  episodes: Episode[] = ALL_EPISODES
): { previous: Episode | null; next: Episode | null } {
  const idx = episodes.findIndex((ep) => ep.slug === slug);
  if (idx === -1) return { previous: null, next: null };
  return {
    previous: idx < episodes.length - 1 ? episodes[idx + 1] : null,
    next: idx > 0 ? episodes[idx - 1] : null
  };
}

export function filterEpisodes(
  episodes: Episode[],
  query: string,
  locationFilter: string | null
): Episode[] {
  const q = normalizeSearchText(query);
  const loc = locationFilter ? normalizeSearchText(locationFilter) : null;

  return episodes.filter((ep) => {
    if (loc) {
      const hasLocation = ep.locations.some(
        (l) => normalizeSearchText(l.country) === loc || normalizeSearchText(l.city ?? '') === loc
      );
      if (!hasLocation) return false;
    }

    if (!q) return true;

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

export function pickRandomEpisode(episodes: Episode[], excludeSlug?: string): Episode | null {
  if (episodes.length === 0) return null;
  if (episodes.length === 1) return episodes[0];
  const pool = excludeSlug ? episodes.filter((ep) => ep.slug !== excludeSlug) : episodes;
  const source = pool.length > 0 ? pool : episodes;
  return source[Math.floor(Math.random() * source.length)];
}

export function buildLocationClusters(episodes: Episode[]): GlobeLocationCluster[] {
  const map = new Map<string, GlobeLocationCluster>();

  for (const ep of episodes) {
    for (const loc of ep.locations) {
      const key = loc.country;
      const existing = map.get(key);
      if (existing) {
        existing.episodes.push(ep);
        for (const guest of ep.guests) {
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
          guests: [...ep.guests],
          episodes: [ep]
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.episodes.length - a.episodes.length);
}

export function formatEpisodeDate(isoDate: string, locale: 'es' | 'en'): string {
  if (!isoDate) return '';
  const date = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(locale === 'es' ? 'es-ES' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(date);
}
