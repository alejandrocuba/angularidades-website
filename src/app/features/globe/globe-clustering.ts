import { GlobeLocationCluster } from '../../data/episode.model';
import { projectSphericalPoint } from './world-land-dots';

export interface StaticGlobeGroup {
  key: string;
  lat: number;
  lng: number;
  members: GlobeLocationCluster[];
  hasInPerson: boolean;
  label: string;
}

export interface GlobeGroup extends StaticGlobeGroup {
  xPct: number;
  yPct: number;
  z: number;
  horizonOpacity: number;
}

export interface ExpandedPinVertex {
  cluster: GlobeLocationCluster;
  xPct: number;
  yPct: number;
}

export interface ExpandedGeometry {
  centerX: number;
  centerY: number;
  vertices: ExpandedPinVertex[];
}

const DEG_TO_RAD = Math.PI / 180;
const GLOBE_RADIUS_PCT = 40.5;
const MIN_TOUCH_TARGET_PX = 44;
export const DEFAULT_GROUP_ANGLE_DEG = 8.5;
export const COMPACT_GROUP_ANGLE_DEG = 18;
const FADE_START_Z = 0.04;
const FADE_END_Z = 0.28;

/**
 * Computes the minimum spherical angle (in degrees) needed to keep adjacent pin
 * touch targets separated by at least 44px on the rendered globe diameter.
 */
export function computeGroupAngleDeg(stageSize: number): number {
  const safeSize = Math.max(220, stageSize);
  const radiusPx = safeSize * (GLOBE_RADIUS_PCT / 100);
  const rawDeg = Math.asin(Math.min(1, MIN_TOUCH_TARGET_PX / radiusPx)) / DEG_TO_RAD;
  return Math.max(DEFAULT_GROUP_ANGLE_DEG, Math.min(COMPACT_GROUP_ANGLE_DEG, rawDeg));
}

function angularDistanceDeg(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const phi1 = lat1 * DEG_TO_RAD;
  const phi2 = lat2 * DEG_TO_RAD;
  const dPhi = (lat2 - lat1) * DEG_TO_RAD;
  const dLambda = (lng2 - lng1) * DEG_TO_RAD;
  const a = Math.sin(dPhi / 2) ** 2 + Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return c / DEG_TO_RAD;
}

export function formatClusterLabel(cluster: GlobeLocationCluster): string {
  if (cluster.event && cluster.city) return `${cluster.event} · ${cluster.city}`;
  return cluster.event || cluster.city || cluster.country;
}

function buildGroupLabel(members: GlobeLocationCluster[]): string {
  if (members.length === 1) {
    return formatClusterLabel(members[0]);
  }
  const names = Array.from(new Set(members.map(formatClusterLabel)));
  if (names.length <= 3) return names.join(' · ');
  return `${names.slice(0, 3).join(' · ')} (+${names.length - 3})`;
}

function toUnitVector(latDeg: number, lngDeg: number): [number, number, number] {
  const lat = latDeg * DEG_TO_RAD;
  const lng = lngDeg * DEG_TO_RAD;
  const cosLat = Math.cos(lat);
  return [cosLat * Math.cos(lng), cosLat * Math.sin(lng), Math.sin(lat)];
}

function vectorToLatLng(x: number, y: number, z: number): { lat: number; lng: number } {
  const hyp = Math.hypot(x, y);
  return {
    lat: Math.atan2(z, hyp) / DEG_TO_RAD,
    lng: Math.atan2(y, x) / DEG_TO_RAD
  };
}

/**
 * Clusters locations strictly in 3D spherical angle space so group membership
 * and badge counts never fluctuate during globe rotation.
 */
export function buildStaticGlobeGroups(
  clusters: GlobeLocationCluster[],
  groupAngleDeg = DEFAULT_GROUP_ANGLE_DEG
): StaticGlobeGroup[] {
  const sorted = [...clusters].sort((a, b) => a.key.localeCompare(b.key));
  const groups: {
    anchorLat: number;
    anchorLng: number;
    sumX: number;
    sumY: number;
    sumZ: number;
    members: GlobeLocationCluster[];
  }[] = [];

  for (const cluster of sorted) {
    const [vx, vy, vz] = toUnitVector(cluster.lat, cluster.lng);
    let target: (typeof groups)[number] | undefined;
    for (const g of groups) {
      const centroid = vectorToLatLng(g.sumX, g.sumY, g.sumZ);
      if (
        angularDistanceDeg(cluster.lat, cluster.lng, g.anchorLat, g.anchorLng) < groupAngleDeg &&
        angularDistanceDeg(cluster.lat, cluster.lng, centroid.lat, centroid.lng) < groupAngleDeg
      ) {
        target = g;
        break;
      }
    }

    if (target) {
      target.sumX += vx;
      target.sumY += vy;
      target.sumZ += vz;
      target.members.push(cluster);
    } else {
      groups.push({
        anchorLat: cluster.lat,
        anchorLng: cluster.lng,
        sumX: vx,
        sumY: vy,
        sumZ: vz,
        members: [cluster]
      });
    }
  }

  // Merge any pair of final group centroids that ended up closer than groupAngleDeg
  // so touch targets never overlap near the globe horizon (WCAG 2.5.8 target-size).
  let merged = true;
  while (merged) {
    merged = false;
    for (let i = 0; i < groups.length && !merged; i++) {
      for (let j = i + 1; j < groups.length && !merged; j++) {
        const ci = vectorToLatLng(groups[i].sumX, groups[i].sumY, groups[i].sumZ);
        const cj = vectorToLatLng(groups[j].sumX, groups[j].sumY, groups[j].sumZ);
        if (angularDistanceDeg(ci.lat, ci.lng, cj.lat, cj.lng) < groupAngleDeg) {
          groups[i].sumX += groups[j].sumX;
          groups[i].sumY += groups[j].sumY;
          groups[i].sumZ += groups[j].sumZ;
          groups[i].members.push(...groups[j].members);
          groups.splice(j, 1);
          merged = true;
        }
      }
    }
  }

  return groups.map((g) => {
    const centroid = vectorToLatLng(g.sumX, g.sumY, g.sumZ);
    return {
      key: g.members.map((m) => m.key).join('|'),
      lat: centroid.lat,
      lng: centroid.lng,
      members: g.members,
      hasInPerson: g.members.some((m) => Boolean(m.inPerson)),
      label: buildGroupLabel(g.members)
    };
  });
}

export function projectGlobeGroups(
  staticGroups: StaticGlobeGroup[],
  rotLat: number,
  rotLng: number
): GlobeGroup[] {
  const visible: GlobeGroup[] = [];
  for (const group of staticGroups) {
    const p = projectSphericalPoint(group.lat, group.lng, rotLat, rotLng, GLOBE_RADIUS_PCT, 50, 50);
    if (p.z <= FADE_START_Z) continue;
    const t = Math.min(1, Math.max(0, (p.z - FADE_START_Z) / (FADE_END_Z - FADE_START_Z)));
    const smooth = t * t * (3 - 2 * t);
    visible.push({
      ...group,
      xPct: p.x,
      yPct: p.y,
      z: p.z,
      horizonOpacity: smooth
    });
  }
  return visible;
}

export function buildExpandedGeometry(group: GlobeGroup, stageSize = 320): ExpandedGeometry {
  const count = group.members.length;
  const safeStage = Math.max(220, stageSize);
  const baseRadius = count <= 2 ? 7.2 : count === 3 ? 8.2 : count <= 5 ? 9.2 : 10.2;
  const minSepPx = 46;
  const minCenterPx = 46;
  const chordRadiusPx = count > 1 ? minSepPx / (2 * Math.sin(Math.PI / count)) : minCenterPx;
  const minRadiusPx = Math.max(minCenterPx, chordRadiusPx);
  const minRadiusPct = (minRadiusPx / safeStage) * 100;
  const marginPct = Math.max(10, (22 / safeStage) * 100);
  const clampPct = (val: number) => Math.max(marginPct, Math.min(100 - marginPct, val));

  const startAngle = -Math.PI * 0.62;
  const vertices: ExpandedPinVertex[] = [];

  if (minRadiusPct > 38 && count > 6) {
    const innerCount = Math.min(6, count);
    const innerRadius = Math.max(15, (48 / safeStage) * 100);
    const outerCount = count - innerCount;
    const outerRadius = Math.min(40, innerRadius + (48 / safeStage) * 100);

    group.members.forEach((cluster, idx) => {
      const isInner = idx < innerCount;
      const ringCount = isInner ? innerCount : outerCount;
      const ringIdx = isInner ? idx : idx - innerCount;
      const angle =
        startAngle + ((Math.PI * 2) / ringCount) * ringIdx + (isInner ? 0 : Math.PI / ringCount);
      const radius = isInner ? innerRadius : outerRadius;
      vertices.push({
        cluster,
        xPct: clampPct(group.xPct + Math.cos(angle) * radius),
        yPct: clampPct(group.yPct + Math.sin(angle) * radius)
      });
    });
  } else {
    const step = (Math.PI * 2) / count;
    const useJitter = minRadiusPct <= baseRadius;
    const effectiveRadius = Math.max(baseRadius, minRadiusPct);

    group.members.forEach((cluster, idx) => {
      const jitterAngle = useJitter ? Math.sin(idx * 2.1 + 0.7) * 0.16 : 0;
      const jitterRadius = useJitter ? (idx % 2 === 0 ? -1 : 1) * (count > 2 ? 1.1 : 0) : 0;
      const angle = startAngle + step * idx + jitterAngle;
      const radius = effectiveRadius + jitterRadius;
      vertices.push({
        cluster,
        xPct: clampPct(group.xPct + Math.cos(angle) * radius),
        yPct: clampPct(group.yPct + Math.sin(angle) * radius)
      });
    });
  }

  return {
    centerX: group.xPct,
    centerY: group.yPct,
    vertices
  };
}
