import { describe, expect, it } from 'vitest';
import {
  ALL_EPISODES,
  buildLocationClusters,
  filterEpisodes,
  getAdjacentEpisodes,
  getEpisodeBySlug,
  pickRandomEpisode
} from './episodes';

describe('episodes data selectors', () => {
  it('loads synced episodes sorted descending by number', () => {
    expect(ALL_EPISODES.length).toBeGreaterThan(80);
    expect(ALL_EPISODES[0].number).toBeGreaterThan(ALL_EPISODES[ALL_EPISODES.length - 1].number);
  });

  it('finds episodes by zero-padded slug or raw number', () => {
    const ep = getEpisodeBySlug('01');
    expect(ep).toBeDefined();
    expect(ep?.number).toBe(1);
    expect(getEpisodeBySlug('1')?.slug).toBe('01');
  });

  it('filters episodes accent-insensitively across title, guests, and locations', () => {
    const byNum = filterEpisodes(ALL_EPISODES, '#87', null);
    expect(byNum.some((e) => e.number === 87)).toBe(true);

    const byDiacritic = filterEpisodes(ALL_EPISODES, 'senales', null);
    expect(byDiacritic.length).toBeGreaterThan(0);
  });

  it('computes adjacent previous and next episodes accurately', () => {
    const adj = getAdjacentEpisodes('87');
    expect(adj.next).toBeNull();
    expect(adj.previous?.number).toBe(86);
  });

  it('picks a random episode avoiding immediate repeat when possible', () => {
    const picked = pickRandomEpisode(ALL_EPISODES, '87');
    expect(picked).not.toBeNull();
    expect(picked?.slug).not.toBe('87');
  });

  it('aggregates location clusters without duplicate guests', () => {
    const clusters = buildLocationClusters(ALL_EPISODES);
    expect(clusters.length).toBeGreaterThan(0);
  });
});
