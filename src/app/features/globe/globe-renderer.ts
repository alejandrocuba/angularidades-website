import { projectSphericalPoint, WORLD_CONTINENT_POLYGONS } from './world-land-dots';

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

function projectToHorizon(
  latDeg: number,
  lngDeg: number,
  rotLatDeg: number,
  rotLngDeg: number,
  radius: number,
  cx: number,
  cy: number
): { x: number; y: number; visible: boolean } {
  const p = projectSphericalPoint(latDeg, lngDeg, rotLatDeg, rotLngDeg, radius, cx, cy);
  if (p.z >= 0) {
    return { x: p.x, y: p.y, visible: true };
  }
  const dx = p.x - cx;
  const dy = p.y - cy;
  const dist = Math.hypot(dx, dy) || 1;
  return {
    x: cx + (dx / dist) * radius,
    y: cy + (dy / dist) * radius,
    visible: false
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
  const radius = size * 0.405;

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, size, size);

  // Clean atmospheric solar glow
  const outerGlow = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.22);
  outerGlow.addColorStop(0, 'rgba(234, 118, 0, 0.28)');
  outerGlow.addColorStop(0.35, 'rgba(255, 184, 28, 0.12)');
  outerGlow.addColorStop(0.7, 'rgba(234, 118, 0, 0.04)');
  outerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.22, 0, Math.PI * 2);
  ctx.fillStyle = outerGlow;
  ctx.fill();

  // Fully opaque planetary sphere (blocks starfield behind it)
  const sphereGrad = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.3,
    radius * 0.08,
    cx,
    cy,
    radius
  );
  sphereGrad.addColorStop(0, '#4f2209');
  sphereGrad.addColorStop(0.45, palette.sphereCenter);
  sphereGrad.addColorStop(0.85, palette.sphereEdge);
  sphereGrad.addColorStop(1, '#140802');

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = sphereGrad;
  ctx.fill();

  // Clip continents and shading cleanly inside the sphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  // Cohesive sunlit landmass fill (no harsh outline strokes, no blobby curves)
  const landGrad = ctx.createRadialGradient(
    cx - radius * 0.24,
    cy - radius * 0.24,
    radius * 0.05,
    cx,
    cy,
    radius * 1.05
  );
  landGrad.addColorStop(0, 'rgba(255, 184, 28, 0.42)');
  landGrad.addColorStop(0.58, 'rgba(234, 118, 0, 0.30)');
  landGrad.addColorStop(1, 'rgba(130, 56, 12, 0.16)');
  ctx.fillStyle = landGrad;

  for (const ring of WORLD_CONTINENT_POLYGONS) {
    let anyVisible = false;
    ctx.beginPath();
    for (let i = 0; i < ring.length; i++) {
      const [lat, lng] = ring[i];
      const pt = projectToHorizon(lat, lng, rotLat, rotLng, radius, cx, cy);
      if (pt.visible) anyVisible = true;
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    if (anyVisible) {
      ctx.closePath();
      ctx.fill();
    }
  }

  // Subtle inner Fresnel rim light
  const innerRim = ctx.createRadialGradient(
    cx - radius * 0.18,
    cy - radius * 0.18,
    radius * 0.62,
    cx,
    cy,
    radius
  );
  innerRim.addColorStop(0, 'rgba(255, 184, 28, 0)');
  innerRim.addColorStop(0.8, 'rgba(234, 118, 0, 0.05)');
  innerRim.addColorStop(1, 'rgba(255, 184, 28, 0.24)');
  ctx.fillStyle = innerRim;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  // Subtle horizon edge
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = palette.rimStroke.replace(/[\d.]+\)$/, '0.25)');
  ctx.stroke();

  ctx.restore();
}
