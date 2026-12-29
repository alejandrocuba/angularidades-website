import { describe, expect, it } from 'vitest';
import { GlobeLocationCluster } from '../../data/episode.model';
import { ALL_EPISODES, buildLocationClusters } from '../../data/episodes';
import {
  buildExpandedGeometry,
  buildStaticGlobeGroups,
  COMPACT_GROUP_ANGLE_DEG,
  computeGroupAngleDeg,
  DEFAULT_GROUP_ANGLE_DEG,
  formatClusterLabel,
  projectGlobeGroups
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

  it('scales clustering angle proportionally to stage size to preserve 44px touch targets', () => {
    expect(computeGroupAngleDeg(704)).toBeLessThan(computeGroupAngleDeg(500));
    expect(computeGroupAngleDeg(500)).toBeLessThan(computeGroupAngleDeg(360));
    expect(computeGroupAngleDeg(500)).toBeCloseTo(12.5, 0);
    expect(computeGroupAngleDeg(900)).toBe(DEFAULT_GROUP_ANGLE_DEG);
    expect(computeGroupAngleDeg(100)).toBe(COMPACT_GROUP_ANGLE_DEG);
  });

  it('prevents greedy chaining across a sequence of nearby points', () => {
    const chain: GlobeLocationCluster[] = [0, 6, 12, 18, 24].map((lng) => ({
      key: `city-${String(lng).padStart(2, '0')}|test`,
      country: 'Test',
      city: `City ${lng}`,
      lat: 10,
      lng,
      episodes: []
    }));

    const groups = buildStaticGlobeGroups(chain, 10);
    expect(groups.length).toBeGreaterThanOrEqual(2);
    expect(groups[1].lng - groups[0].lng).toBeGreaterThanOrEqual(10);
  });

  it('keeps real catalog clusters distributed without mega-blobs across viewports', () => {
    const clusters = buildLocationClusters(ALL_EPISODES);

    const desktopGroups = buildStaticGlobeGroups(clusters, computeGroupAngleDeg(704));
    expect(desktopGroups.length).toBeGreaterThanOrEqual(12);
    expect(Math.max(...desktopGroups.map((g) => g.members.length))).toBeLessThanOrEqual(8);

    const laptopGroups = buildStaticGlobeGroups(clusters, computeGroupAngleDeg(500));
    expect(laptopGroups.length).toBeGreaterThanOrEqual(10);
    expect(Math.max(...laptopGroups.map((g) => g.members.length))).toBeLessThanOrEqual(12);

    const mobileGroups = buildStaticGlobeGroups(clusters, computeGroupAngleDeg(360));
    expect(mobileGroups.length).toBeGreaterThanOrEqual(7);
    expect(Math.max(...mobileGroups.map((g) => g.members.length))).toBeLessThanOrEqual(22);

    for (const groups of [desktopGroups, laptopGroups, mobileGroups]) {
      const totalMembers = groups.reduce((sum, g) => sum + g.members.length, 0);
      expect(totalMembers).toBe(clusters.length);
    }
  });

  it('formats cluster labels with event and city for in-person venues', () => {
    expect(
      formatClusterLabel({
        key: 'event:ng-conf-2025|estados-unidos',
        country: 'Estados Unidos',
        city: 'Cambridge, Maryland',
        event: 'ng-conf 2025',
        inPerson: true,
        lat: 38.5632,
        lng: -76.0788,
        episodes: []
      })
    ).toBe('ng-conf 2025 · Cambridge, Maryland');

    expect(
      formatClusterLabel({
        key: 'montevideo|uruguay',
        country: 'Uruguay',
        city: 'Montevideo',
        lat: -34.9011,
        lng: -56.1645,
        episodes: []
      })
    ).toBe('Montevideo');
  });

  it('keeps expanded vertices separated by at least 44px on mobile and desktop', () => {
    const clusters = buildLocationClusters(ALL_EPISODES);
    for (const stageSize of [358, 704]) {
      const groups = buildStaticGlobeGroups(clusters, computeGroupAngleDeg(stageSize));
      const projected = projectGlobeGroups(groups, 14, -62);
      const multi = projected.find((g) => g.members.length >= 2);
      expect(multi).toBeDefined();
      const geo = buildExpandedGeometry(multi!, stageSize);

      for (let i = 0; i < geo.vertices.length; i++) {
        const vi = geo.vertices[i];
        const centerDistPx =
          (Math.hypot(vi.xPct - geo.centerX, vi.yPct - geo.centerY) / 100) * stageSize;
        expect(centerDistPx).toBeGreaterThanOrEqual(43.5);

        for (let j = i + 1; j < geo.vertices.length; j++) {
          const vj = geo.vertices[j];
          const pairDistPx = (Math.hypot(vi.xPct - vj.xPct, vi.yPct - vj.yPct) / 100) * stageSize;
          expect(pairDistPx).toBeGreaterThanOrEqual(43.5);
        }
      }
    }
  });
});
