import { describe, expect, it } from 'vitest';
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
});
