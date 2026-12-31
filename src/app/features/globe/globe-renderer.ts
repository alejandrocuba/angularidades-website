import { geoOrthographic, geoPath } from 'd3-geo';
import { WORLD_LAND_GEOJSON } from './world-land-dots';

export interface GlobePalette {
  sphereHighlight: string;
  sphereCenter: string;
  sphereEdge: string;
  sphereShadow: string;
  rimStroke: string;
  rimStrokeMuted: string;
  glowInner: string;
  glowMid: string;
  glowOuter: string;
  glowFade: string;
  landInner: string;
  landMid: string;
  landOuter: string;
  innerRimStart: string;
  innerRimMid: string;
  innerRimEnd: string;
}

interface GlobeGradients {
  size: number;
  outerGlow: CanvasGradient;
  sphereGrad: CanvasGradient;
  landGrad: CanvasGradient;
  innerRim: CanvasGradient;
}

const gradientCache = new WeakMap<CanvasRenderingContext2D, GlobeGradients>();

// Reused across animation frames to avoid per-frame projection/path allocations.
const sharedProjection = geoOrthographic().clipAngle(90).precision(0.5);
const sharedPath = geoPath(sharedProjection);

export function readGlobePalette(canvas: HTMLCanvasElement): GlobePalette {
  const styles = getComputedStyle(canvas);
  const rimStroke = styles.getPropertyValue('--globe-rim').trim();
  return {
    sphereHighlight: styles.getPropertyValue('--globe-sphere-highlight').trim(),
    sphereCenter: styles.getPropertyValue('--globe-sphere-center').trim(),
    sphereEdge: styles.getPropertyValue('--globe-sphere-edge').trim(),
    sphereShadow: styles.getPropertyValue('--globe-sphere-shadow').trim(),
    rimStroke,
    rimStrokeMuted: rimStroke.replace(/[\d.]+\)$/, '0.25)'),
    glowInner: styles.getPropertyValue('--globe-glow-inner').trim(),
    glowMid: styles.getPropertyValue('--globe-glow-mid').trim(),
    glowOuter: styles.getPropertyValue('--globe-glow-outer').trim(),
    glowFade: styles.getPropertyValue('--globe-glow-fade').trim(),
    landInner: styles.getPropertyValue('--globe-land-inner').trim(),
    landMid: styles.getPropertyValue('--globe-land-mid').trim(),
    landOuter: styles.getPropertyValue('--globe-land-outer').trim(),
    innerRimStart: styles.getPropertyValue('--globe-inner-rim-start').trim(),
    innerRimMid: styles.getPropertyValue('--globe-inner-rim-mid').trim(),
    innerRimEnd: styles.getPropertyValue('--globe-inner-rim-end').trim()
  };
}

function getOrCreateGradients(
  ctx: CanvasRenderingContext2D,
  size: number,
  cx: number,
  cy: number,
  radius: number,
  palette: GlobePalette
): GlobeGradients {
  const cached = gradientCache.get(ctx);
  if (cached && cached.size === size) return cached;

  const outerGlow = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.22);
  outerGlow.addColorStop(0, palette.glowInner);
  outerGlow.addColorStop(0.35, palette.glowMid);
  outerGlow.addColorStop(0.7, palette.glowOuter);
  outerGlow.addColorStop(1, palette.glowFade);

  const sphereGrad = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.3,
    radius * 0.08,
    cx,
    cy,
    radius
  );
  sphereGrad.addColorStop(0, palette.sphereHighlight);
  sphereGrad.addColorStop(0.45, palette.sphereCenter);
  sphereGrad.addColorStop(0.85, palette.sphereEdge);
  sphereGrad.addColorStop(1, palette.sphereShadow);

  const landGrad = ctx.createRadialGradient(
    cx - radius * 0.24,
    cy - radius * 0.24,
    radius * 0.05,
    cx,
    cy,
    radius * 1.05
  );
  landGrad.addColorStop(0, palette.landInner);
  landGrad.addColorStop(0.58, palette.landMid);
  landGrad.addColorStop(1, palette.landOuter);

  const innerRim = ctx.createRadialGradient(
    cx - radius * 0.18,
    cy - radius * 0.18,
    radius * 0.62,
    cx,
    cy,
    radius
  );
  innerRim.addColorStop(0, palette.innerRimStart);
  innerRim.addColorStop(0.8, palette.innerRimMid);
  innerRim.addColorStop(1, palette.innerRimEnd);

  const created: GlobeGradients = { size, outerGlow, sphereGrad, landGrad, innerRim };
  gradientCache.set(ctx, created);
  return created;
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

  const targetWidth = Math.max(1, Math.round(size * dpr));
  const targetHeight = Math.max(1, Math.round(size * dpr));
  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }

  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.405;
  const grads = getOrCreateGradients(ctx, size, cx, cy, radius, palette);

  sharedProjection.rotate([-rotLng, -rotLat, 0]).scale(radius).translate([cx, cy]);
  sharedPath.context(ctx);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(canvas.width / size, canvas.height / size);

  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.22, 0, Math.PI * 2);
  ctx.fillStyle = grads.outerGlow;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = grads.sphereGrad;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  ctx.beginPath();
  sharedPath(WORLD_LAND_GEOJSON);
  ctx.fillStyle = grads.landGrad;
  ctx.fill();

  ctx.fillStyle = grads.innerRim;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = palette.rimStrokeMuted;
  ctx.stroke();

  ctx.restore();
}
