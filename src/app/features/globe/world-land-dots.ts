export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  visible: boolean;
}

const DEG_TO_RAD = Math.PI / 180;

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
    visible: z1 > 0.05
  };
}

// Compact continent dot-matrix polygons [latMin, latMax, lngMin, lngMax, step]
// generating a crisp orthographic world silhouette (~420 points).
const LAND_RECTS: [number, number, number, number, number][] = [
  // North America
  [52, 68, -162, -135, 6],
  [48, 66, -135, -92, 6],
  [44, 60, -92, -62, 6],
  [30, 48, -124, -76, 5],
  [20, 30, -110, -82, 5],
  // Central America & Caribbean
  [10, 20, -92, -78, 4],
  [18, 23, -84, -72, 4],
  // South America
  [0, 11, -78, -52, 5],
  [-12, 0, -78, -36, 5],
  [-24, -12, -70, -40, 5],
  [-36, -24, -72, -52, 5],
  [-52, -36, -73, -64, 5],
  // Europe
  [36, 44, -9, 3, 4],
  [44, 54, -5, 28, 5],
  [54, 68, 5, 32, 6],
  // Africa
  [18, 35, -16, 32, 6],
  [4, 18, -16, 48, 6],
  [-14, 4, 10, 40, 6],
  [-32, -14, 16, 34, 5],
  // Asia
  [36, 68, 32, 138, 8],
  [18, 36, 36, 120, 7],
  [8, 22, 72, 108, 6],
  // Oceania
  [-36, -14, 115, 152, 6]
];

export const WORLD_LAND_DOTS: [number, number][] = (() => {
  const dots: [number, number][] = [];
  for (const [latMin, latMax, lngMin, lngMax, step] of LAND_RECTS) {
    for (let lat = latMin; lat <= latMax; lat += step) {
      for (let lng = lngMin; lng <= lngMax; lng += step) {
        dots.push([lat, lng]);
      }
    }
  }
  return dots;
})();
