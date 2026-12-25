import { describe, expect, it } from 'vitest';
import { GlobeLocationCluster } from '../../data/episode.model';
import {
  buildStaticGlobeGroups,
  COMPACT_GROUP_ANGLE_DEG,
  DEFAULT_GROUP_ANGLE_DEG
} from './globe-clustering';
import { projectSphericalPoint, WORLD_LAND_DOTS } from './world-land-dots';

describe('world globe projection', () => {
  it('projects a centered front-hemisphere point to the center of the sphere', () => {
    const p = projectSphericalPoint(0, 0, 0, 0, 100, 150, 150);
    expect(p.visible).toBe(true);
    expect(Math.round(p.x)).toBe(150);
    expect(Math.round(p.y)).toBe(150);
    expect(p.z).toBeCloseTo(1, 4);
  });

  it('marks antipodal back-hemisphere points as not visible', () => {
    const p = projectSphericalPoint(0, 180, 0, 0, 100, 150, 150);
    expect(p.visible).toBe(false);
    expect(p.z).toBeLessThan(0);
  });

  it('provides a compact set of continent coordinates', () => {
    expect(WORLD_LAND_DOTS.length).toBeGreaterThan(200);
  });

  it('merges nearby clusters more aggressively with the compact angle threshold', () => {
    const sample: GlobeLocationCluster[] = [
      {
        key: 'la-paz|bolivia',
        country: 'Bolivia',
        city: 'La Paz',
        lat: -16.5,
        lng: -68.15,
        episodes: []
      },
      { key: 'lima|peru', country: 'Perú', city: 'Lima', lat: -12.04, lng: -77.04, episodes: [] }
    ];
    expect(buildStaticGlobeGroups(sample, DEFAULT_GROUP_ANGLE_DEG)).toHaveLength(2);
    expect(buildStaticGlobeGroups(sample, COMPACT_GROUP_ANGLE_DEG)).toHaveLength(1);
  });
});
