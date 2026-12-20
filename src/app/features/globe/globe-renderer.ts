import { projectSphericalPoint, WORLD_LAND_DOTS } from './world-land-dots';

export interface GlobePalette {
  sphereCenter: string;
  sphereEdge: string;
  rimStroke: string;
  landDot: string;
}

export function readGlobePalette(canvas: HTMLCanvasElement): GlobePalette {
  const styles = getComputedStyle(canvas);
  return {
    sphereCenter: styles.getPropertyValue('--globe-sphere-center').trim() || '#3b1a07',
    sphereEdge: styles.getPropertyValue('--globe-sphere-edge').trim() || '#241005',
    rimStroke: styles.getPropertyValue('--globe-rim').trim() || 'rgba(234, 118, 0, 0.45)',
    landDot: styles.getPropertyValue('--globe-land-dot').trim() || 'rgba(255, 184, 28, 0.55)'
  };
}

export function drawGlobeCanvas(
  canvas: HTMLCanvasElement,
  size: number,
  dpr: number,
  rotLat: number,
  rotLng: number,
  palette: GlobePalette
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.43;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, size, size);

  const sphereGrad = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.3,
    radius * 0.1,
    cx,
    cy,
    radius
  );
  sphereGrad.addColorStop(0, palette.sphereCenter);
  sphereGrad.addColorStop(1, palette.sphereEdge);

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = sphereGrad;
  ctx.fill();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = palette.rimStroke;
  ctx.stroke();

  ctx.fillStyle = palette.landDot;
  for (const [lat, lng] of WORLD_LAND_DOTS) {
    const p = projectSphericalPoint(lat, lng, rotLat, rotLng, radius, cx, cy);
    if (!p.visible) continue;
    const dotR = 1.15 + p.z * 0.9;
    ctx.beginPath();
    ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
