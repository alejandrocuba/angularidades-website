import { feature } from 'topojson-client';
import landAtlas from 'world-atlas/land-110m.json';

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  visible: boolean;
}

const DEG_TO_RAD = Math.PI / 180;

/**
 * Orthographic projection matching d3-geo's `geoOrthographic().rotate([-rotLngDeg, -rotLatDeg, 0])`
 * while also returning hemisphere depth `z` for smooth horizon pin fading.
 */
export function projectSphericalPoint(
  latDeg: number,
  lngDeg: number,
  rotLatDeg: number,
  rotLngDeg: number,
  radius: number,
  cx: number,
  cy: number
): ProjectedPoint {
  const lat = latDeg * DEG_TO_RAD;
  const lng = (lngDeg - rotLngDeg) * DEG_TO_RAD;
  const tilt = rotLatDeg * DEG_TO_RAD;

  const cosLat = Math.cos(lat);
  const x0 = cosLat * Math.sin(lng);
  const y0 = Math.sin(lat);
  const z0 = cosLat * Math.cos(lng);

  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const y1 = y0 * cosT - z0 * sinT;
  const z1 = y0 * sinT + z0 * cosT;

  return {
    x: cx + x0 * radius,
    y: cy - y1 * radius,
    z: z1,
    visible: z1 > 0.08
  };
}

/**
 * Validated Natural Earth 110m land geometry decoded once from `world-atlas/land-110m.json`.
 * Rendered with `d3-geo` (`geoOrthographic().clipAngle(90)`) to handle great-circle horizon
 * clipping, polar singularities (including Antarctica), and antimeridian crossings accurately.
 */
type LandTopology = Parameters<typeof feature>[0];
type LandObject = Parameters<typeof feature>[1];

/**
 * Decimates tiny jagged segments and applies one antimeridian-safe Chaikin rounding pass
 * so continent silhouettes look smooth and stylized with a pure single-pass fill.
 */
function smoothCoastlineRing(ring: number[][]): number[][] {
  if (ring.length < 5) return ring;
  const closed = ring.slice(0, -1);

  const simplified: number[][] = [closed[0]];
  const minDistSq = 1.6 * 1.6;
  for (let i = 1; i < closed.length; i++) {
    const prev = simplified[simplified.length - 1];
    const curr = closed[i];
    const dLng = curr[0] - prev[0];
    const dLat = curr[1] - prev[1];
    const crossesSpecial = Math.abs(dLng) > 90 || Math.abs(curr[1]) > 82 || Math.abs(prev[1]) > 82;
    if (crossesSpecial || dLng * dLng + dLat * dLat >= minDistSq) {
      simplified.push(curr);
    }
  }
  if (simplified.length < 4) return ring;

  const smoothed: number[][] = [];
  for (let i = 0; i < simplified.length; i++) {
    const p1 = simplified[i];
    const p2 = simplified[(i + 1) % simplified.length];
    if (Math.abs(p2[0] - p1[0]) > 90 || Math.abs(p1[1]) > 82 || Math.abs(p2[1]) > 82) {
      smoothed.push(p1);
    } else {
      smoothed.push([p1[0] * 0.75 + p2[0] * 0.25, p1[1] * 0.75 + p2[1] * 0.25]);
      smoothed.push([p1[0] * 0.25 + p2[0] * 0.75, p1[1] * 0.25 + p2[1] * 0.75]);
    }
  }
  smoothed.push([smoothed[0][0], smoothed[0][1]]);
  return smoothed;
}

const rawLandGeojson = feature(
  landAtlas as unknown as LandTopology,
  landAtlas.objects.land as unknown as LandObject
);

function smoothLandGeometry(geo: typeof rawLandGeojson): typeof rawLandGeojson {
  const features = 'features' in geo ? geo.features : [geo];
  for (const feat of features) {
    const geom = feat.geometry;
    if (!geom) continue;
    if (geom.type === 'Polygon') {
      geom.coordinates = geom.coordinates.map(smoothCoastlineRing);
    } else if (geom.type === 'MultiPolygon') {
      geom.coordinates = geom.coordinates.map((poly) => poly.map(smoothCoastlineRing));
    }
  }
  return geo;
}

export const WORLD_LAND_GEOJSON = smoothLandGeometry(rawLandGeojson);

function extractLandCoordinates(geo: typeof WORLD_LAND_GEOJSON): [number, number][] {
  const coords: [number, number][] = [];
  const features = 'features' in geo ? geo.features : [geo];
  for (const feat of features) {
    const geom = feat.geometry;
    if (!geom) continue;
    if (geom.type === 'Polygon') {
      for (const ring of geom.coordinates) {
        for (const [lng, lat] of ring) coords.push([lat, lng]);
      }
    } else if (geom.type === 'MultiPolygon') {
      for (const polygon of geom.coordinates) {
        for (const ring of polygon) {
          for (const [lng, lat] of ring) coords.push([lat, lng]);
        }
      }
    }
  }
  return coords;
}

export const WORLD_LAND_DOTS: [number, number][] = extractLandCoordinates(WORLD_LAND_GEOJSON);
