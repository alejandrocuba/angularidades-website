import { geoOrthographic, geoPath } from 'd3-geo';
import { describe, expect, it, vi } from 'vitest';
import { GlobeLocationCluster } from '../../data/episode.model';
import { ALL_EPISODES, buildLocationClusters } from '../../data/episodes';
import {
  buildStaticGlobeGroups,
  COMPACT_GROUP_ANGLE_DEG,
  computeGroupAngleDeg,
  DEFAULT_GROUP_ANGLE_DEG,
  formatClusterLabel
} from './globe-clustering';
import { drawGlobeCanvas, GlobePalette } from './globe-renderer';
import { projectSphericalPoint, WORLD_LAND_DOTS, WORLD_LAND_GEOJSON } from './world-land-dots';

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

  it('decodes valid Natural Earth land geometry with finite bounds and Antarctica', () => {
    expect(WORLD_LAND_GEOJSON.type).toBe('FeatureCollection');
    expect(WORLD_LAND_GEOJSON.features.length).toBeGreaterThan(0);

    let hasAntarctica = false;
    for (const [lat, lng] of WORLD_LAND_DOTS) {
      expect(Number.isFinite(lat)).toBe(true);
      expect(Number.isFinite(lng)).toBe(true);
      expect(lat).toBeGreaterThanOrEqual(-90);
      expect(lat).toBeLessThanOrEqual(90);
      expect(lng).toBeGreaterThanOrEqual(-180);
      expect(lng).toBeLessThanOrEqual(180);
      if (lat < -70) hasAntarctica = true;
    }
    expect(hasAntarctica).toBe(true);
  });

  it('matches d3-geo orthographic projection exactly across orientations', () => {
    const views: [number, number][] = [
      [14, -62],
      [-60, -62],
      [60, 0],
      [45, 5],
      [0, 180]
    ];
    const points: [number, number][] = [
      [40.4168, -3.7038],
      [52.3676, 4.9041],
      [48.2082, 16.3738],
      [25.6866, -100.3161],
      [-34.6037, -58.3816],
      [34.6937, 135.5023]
    ];
    const radius = 100;
    const cx = 150;
    const cy = 150;

    for (const [rotLat, rotLng] of views) {
      const projection = geoOrthographic()
        .rotate([-rotLng, -rotLat, 0])
        .scale(radius)
        .translate([cx, cy])
        .clipAngle(90);

      for (const [lat, lng] of points) {
        const projected = projectSphericalPoint(lat, lng, rotLat, rotLng, radius, cx, cy);
        const d3Point = projection([lng, lat]);
        expect(d3Point).not.toBeNull();
        expect(Math.hypot(projected.x - d3Point![0], projected.y - d3Point![1])).toBeLessThan(1e-6);
      }
    }
  });

  it('keeps all clipped d3-geo land vertices inside the sphere at poles and antimeridian', () => {
    const radius = 200;
    const cx = 250;
    const cy = 250;
    const views: [number, number][] = [
      [14, -62],
      [-60, -62],
      [-85, 0],
      [60, -62],
      [85, 0],
      [45, 5],
      [0, 180]
    ];

    for (const [rotLat, rotLng] of views) {
      const projection = geoOrthographic()
        .rotate([-rotLng, -rotLat, 0])
        .scale(radius)
        .translate([cx, cy])
        .clipAngle(90)
        .precision(0.5);
      const pathD = geoPath(projection)(WORLD_LAND_GEOJSON);
      expect(pathD).toBeTruthy();

      const coords = pathD!.match(/-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?/g) ?? [];
      expect(coords.length).toBeGreaterThan(20);
      for (const pair of coords) {
        const [x, y] = pair.split(',').map(Number);
        expect(Math.hypot(x - cx, y - cy)).toBeLessThanOrEqual(radius + 1.5);
      }
    }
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

  it('excludes event names from cluster labels for in-person venues', () => {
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
    ).toBe('Cambridge, Maryland');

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

  it('builds multiline City, Country tooltipLines for grouped pins', () => {
    const groups = buildStaticGlobeGroups([
      {
        key: 'caguas|puerto-rico',
        country: 'Puerto Rico',
        city: 'Caguas',
        lat: 18.2341,
        lng: -66.0485,
        episodes: []
      },
      {
        key: 'santo-domingo|republica-dominicana',
        country: 'República Dominicana',
        city: 'Santo Domingo',
        lat: 18.4861,
        lng: -69.9312,
        episodes: []
      }
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0].tooltipLines).toEqual([
      'Caguas, Puerto Rico',
      'Santo Domingo, República Dominicana'
    ]);
  });

  it('resizes and clears the full backing canvas when devicePixelRatio changes', () => {
    const gradient = { addColorStop: vi.fn() };
    const ctx = {
      createRadialGradient: vi.fn(() => gradient),
      save: vi.fn(),
      restore: vi.fn(),
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      scale: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      fillRect: vi.fn(),
      stroke: vi.fn(),
      clip: vi.fn()
    };
    const canvas = {
      width: 600,
      height: 600,
      getContext: vi.fn(() => ctx)
    } as unknown as HTMLCanvasElement;
    const palette: GlobePalette = {
      sphereHighlight: '#000',
      sphereCenter: '#000',
      sphereEdge: '#000',
      sphereShadow: '#000',
      rimStroke: 'rgba(0,0,0,1)',
      rimStrokeMuted: 'rgba(0,0,0,0.25)',
      glowInner: '#000',
      glowMid: '#000',
      glowOuter: '#000',
      glowFade: '#000',
      landInner: '#000',
      landMid: '#000',
      landOuter: '#000',
      innerRimStart: '#000',
      innerRimMid: '#000',
      innerRimEnd: '#000'
    };

    drawGlobeCanvas(canvas, 600, 0.75, 14, -62, palette);

    expect(canvas.width).toBe(450);
    expect(canvas.height).toBe(450);
    expect(ctx.setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 450, 450);
    expect(ctx.scale).toHaveBeenCalledWith(0.75, 0.75);
  });
});
