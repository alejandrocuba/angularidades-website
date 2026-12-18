import { projectSphericalPoint, WORLD_LAND_DOTS } from './world-land-dots';

export function drawGlobeCanvas(
  canvas: HTMLCanvasElement,
  size: number,
  dpr: number,
  rotLat: number,
  rotLng: number
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const styles = getComputedStyle(canvas);
  const sphereCenter = styles.getPropertyValue('--globe-sphere-center').trim();
  const sphereEdge = styles.getPropertyValue('--globe-sphere-edge').trim();
  const rimStroke = styles.getPropertyValue('--globe-rim').trim();
  const landDot = styles.getPropertyValue('--globe-land-dot').trim();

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
  sphereGrad.addColorStop(0, sphereCenter);
  sphereGrad.addColorStop(1, sphereEdge);

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = sphereGrad;
  ctx.fill();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = rimStroke;
  ctx.stroke();

  ctx.fillStyle = landDot;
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
