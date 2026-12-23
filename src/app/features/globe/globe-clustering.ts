import { GlobeLocationCluster } from '../../data/episode.model';
import { projectSphericalPoint } from './world-land-dots';

export interface GlobeGroup {
  key: string;
  xPct: number;
  yPct: number;
  members: GlobeLocationCluster[];
  hasInPerson: boolean;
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

const CLUSTER_THRESHOLD_PCT = 6.5;

export function buildGlobeGroups(
  clusters: GlobeLocationCluster[],
  rotLat: number,
  rotLng: number
): GlobeGroup[] {
  const projected = clusters
    .map((cluster) => {
      const p = projectSphericalPoint(cluster.lat, cluster.lng, rotLat, rotLng, 40.5, 50, 50);
      return { cluster, xPct: p.x, yPct: p.y, visible: p.visible };
    })
    .filter((p) => p.visible)
    .sort((a, b) => a.cluster.key.localeCompare(b.cluster.key));

  const groups: { sumX: number; sumY: number; members: GlobeLocationCluster[] }[] = [];

  for (const item of projected) {
    let targetGroup: (typeof groups)[number] | undefined;
    for (const g of groups) {
      const cx = g.sumX / g.members.length;
      const cy = g.sumY / g.members.length;
      if (Math.hypot(item.xPct - cx, item.yPct - cy) < CLUSTER_THRESHOLD_PCT) {
        targetGroup = g;
        break;
      }
    }

    if (targetGroup) {
      targetGroup.sumX += item.xPct;
      targetGroup.sumY += item.yPct;
      targetGroup.members.push(item.cluster);
    } else {
      groups.push({
        sumX: item.xPct,
        sumY: item.yPct,
        members: [item.cluster]
      });
    }
  }

  return groups.map((g) => ({
    key: g.members.map((m) => m.key).join('|'),
    xPct: g.sumX / g.members.length,
    yPct: g.sumY / g.members.length,
    members: g.members,
    hasInPerson: g.members.some((m) => Boolean(m.inPerson))
  }));
}

export function buildExpandedGeometry(group: GlobeGroup): ExpandedGeometry {
  const count = group.members.length;
  const baseRadius = count <= 2 ? 6.8 : count === 3 ? 7.8 : count <= 5 ? 8.8 : 9.8;
  const step = (Math.PI * 2) / count;
  const startAngle = -Math.PI * 0.62;

  const vertices: ExpandedPinVertex[] = group.members.map((cluster, idx) => {
    const jitterAngle = Math.sin(idx * 2.1 + 0.7) * 0.16;
    const jitterRadius = (idx % 2 === 0 ? -1 : 1) * (count > 2 ? 1.1 : 0);
    const angle = startAngle + step * idx + jitterAngle;
    const radius = baseRadius + jitterRadius;
    const rawX = group.xPct + Math.cos(angle) * radius;
    const rawY = group.yPct + Math.sin(angle) * radius;
    return {
      cluster,
      xPct: Math.max(10, Math.min(90, rawX)),
      yPct: Math.max(10, Math.min(90, rawY))
    };
  });

  return {
    centerX: group.xPct,
    centerY: group.yPct,
    vertices
  };
}
