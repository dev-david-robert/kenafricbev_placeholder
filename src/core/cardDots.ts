import type { FlavorSlug } from './flavors';

export type CardDotVariant =
  | 'wave'
  | 'orbit'
  | 'grid'
  | 'burst-nova'
  | 'cola-helix'
  | 'cola-cascade'
  | 'refresh-ripples'
  | 'refresh-tide'
  | 'refresh-crystals'
  | 'power-chevrons'
  | 'power-turbine'
  | 'power-bars'
  | 'recharge-pulse'
  | 'recharge-arcs';

export const FLAVOR_CARD_VARIANTS: Record<FlavorSlug, readonly [CardDotVariant, CardDotVariant, CardDotVariant]> = {
  burst: ['burst-nova', 'orbit', 'wave'],
  'cola-boost': ['cola-helix', 'cola-cascade', 'grid'],
  refresh: ['refresh-ripples', 'refresh-tide', 'refresh-crystals'],
  power: ['power-chevrons', 'power-turbine', 'power-bars'],
  recharge: ['recharge-pulse', 'recharge-arcs', 'orbit'],
  original: ['wave', 'orbit', 'grid'],
};

interface CardDotPalette {
  primary: [number, number, number];
  secondary: [number, number, number];
  accent: [number, number, number];
}

const CARD_DOT_PALETTES: Record<FlavorSlug, CardDotPalette> = {
  burst: {
    primary: [216, 162, 255],
    secondary: [132, 92, 255],
    accent: [254, 244, 88],
  },
  'cola-boost': {
    primary: [255, 138, 138],
    secondary: [255, 178, 92],
    accent: [254, 244, 88],
  },
  refresh: {
    primary: [254, 244, 88],
    secondary: [245, 200, 76],
    accent: [255, 255, 255],
  },
  power: {
    primary: [224, 228, 218],
    secondary: [255, 166, 62],
    accent: [254, 244, 88],
  },
  recharge: {
    primary: [255, 178, 128],
    secondary: [110, 142, 255],
    accent: [254, 244, 88],
  },
  original: {
    primary: [112, 224, 255],
    secondary: [68, 152, 255],
    accent: [254, 244, 88],
  },
};

function rgba(rgb: [number, number, number], alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rgb: [number, number, number], a: number): void {
  if (a <= 0.015) return;
  ctx.fillStyle = rgba(rgb, Math.min(0.96, a));
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Signature twisting 3D dotted wave ribbon (Original / Burst) */
function drawWaveRibbon(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const rows = 20;
  const cols = 74;
  const startX = w * 0.14;
  const spanX = w * 0.94;
  const centerY = h * 0.56;
  const ampY = h * 0.24;
  const bandHalf = h * 0.21;

  for (let r = 0; r < rows; r++) {
    const vCentered = (r / (rows - 1)) * 2 - 1;
    const isAccent = r === 6 || r === 13;
    const isSecondary = !isAccent && r % 3 === 1;
    const baseRgb = isAccent ? pal.accent : isSecondary ? pal.secondary : pal.primary;

    for (let c = 0; c < cols; c++) {
      const u = (c / cols + t * 0.08 + (r % 2) * (0.45 / cols)) % 1;
      const x = startX + u * spanX;
      const edgeFade = Math.min(1, u * 4.5) * Math.min(1, (1 - u) * 5.0);
      if (edgeFade <= 0.02) continue;

      const phase = u * Math.PI * 2.1 - t * 1.15;
      const spineY = centerY - Math.sin(phase) * ampY - (u - 0.5) * h * 0.18;
      const twist = phase * 0.95 + Math.cos(u * Math.PI * 1.6 + t * 0.55) * 0.85;
      const y = spineY + Math.cos(twist) * vCentered * bandHalf;
      const depthNorm = (Math.sin(twist) * vCentered + 1) * 0.5;
      const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 4.0 - t * 2.2 + r * 0.35);

      const alpha = edgeFade * (isAccent ? 0.52 + depthNorm * 0.42 : 0.2 + depthNorm * 0.52) * (0.8 + pulse * 0.2);
      dot(ctx, x, y, (isAccent ? 1.55 : 1.05) + depthNorm * 0.65, baseRgb, alpha);
    }
  }
}

/** Tilted concentric orbital vortex (Original / Burst / Recharge) */
function drawOrbitalVortex(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const cx = w * 0.72;
  const cy = h * 0.68;
  const maxRx = Math.max(w, h) * 0.76;
  const tilt = -0.34 + Math.sin(t * 0.28) * 0.05;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);

  const rings = 15;
  for (let i = 0; i < rings; i++) {
    const rFrac = (i + 1) / rings;
    const rx = (0.1 + Math.pow(rFrac, 1.08) * 0.92) * maxRx;
    const ry = rx * (0.34 + 0.08 * Math.sin(t * 0.55 + rFrac * 2.4));

    const isAccent = i === 3 || i === 10;
    const isSecondary = !isAccent && i % 3 === 0;
    const baseRgb = isAccent ? pal.accent : isSecondary ? pal.secondary : pal.primary;

    const dotCount = Math.round(28 + i * 7);
    const speed = (0.28 + (1 - rFrac) * 0.26) * (i % 2 === 0 ? 1 : -1);

    for (let d = 0; d < dotCount; d++) {
      const angle = (d / dotCount) * Math.PI * 2 + t * speed;
      const lx = Math.cos(angle) * rx;
      const ly = Math.sin(angle) * ry;
      const x = cx + lx * cosT - ly * sinT;
      const y = cy + lx * sinT + ly * cosT;
      if (x < -8 || x > w + 8 || y < -8 || y > h + 8) continue;

      const front = (Math.sin(angle) + 1) * 0.5;
      const leftMask = Math.min(1, Math.max(0.18, (x / w) * 1.15));
      const pulse = 0.5 + 0.5 * Math.sin(angle * 2 - t * 1.8 + i * 0.45);
      const alpha = leftMask * (isAccent ? 0.58 + front * 0.4 : 0.24 + front * 0.48) * (0.8 + pulse * 0.2);
      dot(ctx, x, y, (isAccent ? 1.55 : 1.08) + front * 0.58, baseRgb, alpha);
    }
  }
}

/** Perspective vanishing-point dotted grid horizon (Original / Cola Boost) */
function drawPerspectiveGrid(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const vpX = w * 0.62;
  const vpY = h * 0.56;
  const floorH = h * 0.5;

  const rays = 17;
  const rayDots = 34;
  for (let r = 0; r < rays; r++) {
    const rNorm = (r / (rays - 1)) * 2 - 1;
    const baseX = vpX + rNorm * w * 0.96;
    const isCenter = r === Math.floor(rays / 2);
    const isSecondary = !isCenter && r % 3 === 0;
    const baseRgb = isCenter ? pal.accent : isSecondary ? pal.secondary : pal.primary;

    for (let d = 0; d < rayDots; d++) {
      const z = (d / rayDots + t * 0.24) % 1;
      const persp = Math.pow(z, 2.0);
      const waveLift = Math.sin(z * Math.PI * 3.0 - t * 1.6 + Math.abs(rNorm) * 2.2) * h * 0.02 * persp;
      const x = vpX + (baseX - vpX) * persp;
      const y = vpY + floorH * persp + waveLift;
      if (x < -6 || x > w + 6 || y < -6 || y > h + 6) continue;

      const fade = Math.min(1, z * 2.8) * Math.min(1, (1 - z) * 5.0);
      dot(ctx, x, y, 0.95 + persp * 1.05, baseRgb, fade * (isCenter ? 0.92 : 0.34 + persp * 0.54));
    }
  }

  const scanRows = 13;
  const scanCols = 56;
  for (let row = 0; row < scanRows; row++) {
    const z = (row / scanRows + t * 0.2) % 1;
    const persp = Math.pow(z, 1.95);
    const isAccent = row % 4 === 2;
    const baseRgb = isAccent ? pal.accent : pal.primary;
    const rowWidth = w * (0.34 + persp * 1.18);
    const baseY = vpY + floorH * persp;

    for (let c = 0; c < scanCols; c++) {
      const u = c / (scanCols - 1);
      const uCentered = u * 2 - 1;
      const x = vpX + uCentered * rowWidth * 0.5;
      if (x < -6 || x > w + 6) continue;

      const arcLift = Math.pow(Math.abs(uCentered), 2.1) * h * 0.026 * (1 - persp * 0.55);
      const ripple = Math.sin(u * Math.PI * 3.0 - t * 1.4 + row) * h * 0.01 * persp;
      const y = baseY + arcLift + ripple;
      const fade = Math.min(1, z * 3.2) * Math.min(1, (1 - z) * 5.0);
      dot(ctx, x, y, (isAccent ? 1.3 : 0.95) + persp * 0.72, baseRgb, fade * (isAccent ? 0.8 : 0.28 + persp * 0.44));
    }
  }
}

/** BURST 01: Explosive radiating starburst rays streaming outward from an energetic focal hub */
function drawBurstNova(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const cx = w * 0.74;
  const cy = h * 0.54;
  const maxR = Math.max(w, h) * 0.72;
  const rays = 26;
  const dotsPerRay = 26;

  for (let i = 0; i < rays; i++) {
    const baseAngle = (i / rays) * Math.PI * 2 + Math.sin(t * 0.32) * 0.14;
    const isAccent = i % 5 === 0;
    const isSecondary = !isAccent && i % 2 === 1;
    const rgb = isAccent ? pal.accent : isSecondary ? pal.secondary : pal.primary;
    const swirl = isAccent ? 0.22 : 0.36;

    for (let d = 0; d < dotsPerRay; d++) {
      // Continuously shoot outward from the core
      const rFrac = (d / dotsPerRay + t * (0.28 + (i % 3) * 0.04)) % 1;
      const rad = 14 + Math.pow(rFrac, 1.18) * maxR;
      const ang = baseAngle + rFrac * swirl * (i % 2 === 0 ? 1 : -1);
      const x = cx + Math.cos(ang) * rad;
      const y = cy + Math.sin(ang) * rad * 0.86;
      if (x < -8 || x > w + 8 || y < -8 || y > h + 8) continue;

      const fade = Math.min(1, rFrac * 4.5) * Math.min(1, (1 - rFrac) * 2.2);
      const leftMask = Math.min(1, Math.max(0.18, (x / w) * 1.25));
      const size = (isAccent ? 1.65 : 1.0) + rFrac * 0.75;
      dot(ctx, x, y, size, rgb, fade * leftMask * (isAccent ? 0.92 : 0.58));
    }
  }
}

/** COLA BOOST 01: Intertwined double-helix spiral ribbons rising with ginseng vitality */
function drawColaHelix(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const startX = w * 0.16;
  const spanX = w * 0.9;
  const centerY = h * 0.54;
  const ampY = h * 0.26;
  const cols = 78;

  for (let strand = 0; strand < 2; strand++) {
    const offset = strand * Math.PI;
    const strandRgb = strand === 0 ? pal.accent : pal.primary;

    for (let sub = -2; sub <= 2; sub++) {
      const subSpread = sub * 6.5;
      const isCore = sub === 0;
      const rgb = isCore ? strandRgb : strand === 0 ? pal.secondary : pal.primary;

      for (let c = 0; c < cols; c++) {
        const u = (c / cols + t * 0.095) % 1;
        const x = startX + u * spanX;
        const fade = Math.min(1, u * 4.0) * Math.min(1, (1 - u) * 4.0);
        const phase = u * Math.PI * 3.1 - t * 1.35 + offset;
        const y = centerY + Math.sin(phase) * ampY + subSpread * Math.cos(phase * 0.5);
        const depth = (Math.cos(phase) + 1) * 0.5;
        dot(ctx, x, y, (isCore ? 1.4 : 0.85) + depth * 0.7, rgb, fade * (isCore ? 0.34 + depth * 0.6 : 0.16 + depth * 0.32));
      }
    }
  }

  // Delicate dotted rungs connecting the helix strands
  const rungs = 24;
  for (let r = 0; r < rungs; r++) {
    const u = (r / rungs + t * 0.095) % 1;
    const x = startX + u * spanX;
    const fade = Math.min(1, u * 4.0) * Math.min(1, (1 - u) * 4.0);
    const phase = u * Math.PI * 3.1 - t * 1.35;
    const yA = centerY + Math.sin(phase) * ampY;
    const yB = centerY + Math.sin(phase + Math.PI) * ampY;
    for (let k = 1; k < 6; k++) {
      const y = yA + (yB - yA) * (k / 6);
      dot(ctx, x, y, 0.9, pal.secondary, fade * 0.28);
    }
  }
}

/** COLA BOOST 02: Fine ascending effervescent dotted columns drifting gracefully upward */
function drawColaCascade(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const columns = 22;
  const dotsPerCol = 18;

  for (let col = 0; col < columns; col++) {
    const xBase = w * (0.28 + (col / (columns - 1)) * 0.74);
    const isAccent = col % 4 === 0;
    const isSecondary = !isAccent && col % 2 === 1;
    const rgb = isAccent ? pal.accent : isSecondary ? pal.secondary : pal.primary;
    const speed = 0.14 + (col % 5) * 0.032;

    for (let d = 0; d < dotsPerCol; d++) {
      const v = (d / dotsPerCol + t * speed + col * 0.13) % 1;
      // Rise bottom -> top
      const y = h * (1.06 - v * 1.14);
      const sway = Math.sin(v * Math.PI * 3.4 - t * 1.8 + col * 0.9) * (6 + v * 12);
      const x = xBase + sway;
      const fade = Math.min(1, v * 3.8) * Math.min(1, (1 - v) * 2.5);
      const leftMask = Math.min(1, Math.max(0.16, (x / w - 0.15) * 1.4));
      dot(ctx, x, y, (isAccent ? 1.4 : 0.92) + (1 - v) * 0.85, rgb, fade * leftMask * (isAccent ? 0.88 : 0.56));
    }
  }
}

/** REFRESH 01: Serene expanding concentric water ripples */
function drawRefreshRipples(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const centers: Array<{ cx: number; cy: number; shift: number; scale: number }> = [
    { cx: w * 0.74, cy: h * 0.58, shift: 0.0, scale: 0.76 },
    { cx: w * 0.54, cy: h * 0.76, shift: 0.42, scale: 0.52 },
  ];

  for (const c of centers) {
    const rings = 9;
    const maxR = Math.max(w, h) * c.scale;
    for (let i = 0; i < rings; i++) {
      const p = (i / rings + t * 0.18 + c.shift) % 1;
      const rx = p * maxR;
      const ry = rx * 0.54;
      const count = Math.max(18, Math.round(22 + p * 74));
      const fade = Math.sin(p * Math.PI);
      const isAccent = i % 3 === 0;
      const rgb = isAccent ? pal.accent : i % 2 === 0 ? pal.primary : pal.secondary;

      for (let k = 0; k < count; k++) {
        const ang = (k / count) * Math.PI * 2 + t * 0.12;
        const x = c.cx + Math.cos(ang) * rx;
        const y = c.cy + Math.sin(ang) * ry;
        if (x < -6 || x > w + 6 || y < -6 || y > h + 6) continue;
        const leftMask = Math.min(1, Math.max(0.18, (x / w) * 1.15));
        dot(ctx, x, y, (isAccent ? 1.4 : 1.0) + (1 - p) * 0.65, rgb, fade * leftMask * (isAccent ? 0.88 : 0.58));
      }
    }
  }
}

/** REFRESH 02: Broad airy horizontal tide layers gliding smoothly like cool flowing water */
function drawRefreshTide(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const rows = 18;
  const cols = 64;

  for (let r = 0; r < rows; r++) {
    const rFrac = r / (rows - 1);
    const baseY = h * (0.34 + rFrac * 0.68);
    const isAccent = r === 4 || r === 12;
    const rgb = isAccent ? pal.accent : r % 2 === 0 ? pal.primary : pal.secondary;
    const speed = 0.08 + rFrac * 0.05;

    for (let c = 0; c < cols; c++) {
      const u = (c / cols + t * speed) % 1;
      const x = u * (w + 16) - 8;
      const fade = Math.min(1, u * 4.5) * Math.min(1, (1 - u) * 4.5);
      const y =
        baseY +
        Math.sin(u * Math.PI * 3.0 - t * 1.2 + r * 0.42) * (10 + rFrac * 12) +
        Math.cos(u * Math.PI * 6.0 + t * 0.9 - r * 0.28) * 4;
      const leftMask = Math.min(1, Math.max(0.22, 0.22 + u * 0.9));
      dot(ctx, x, y, isAccent ? 1.42 : 0.98 + rFrac * 0.48, rgb, fade * leftMask * (isAccent ? 0.84 : 0.46 + rFrac * 0.22));
    }
  }
}

/** REFRESH 03: Crystalline hexagonal electrolyte lattice pulsing with traveling shimmer */
function drawRefreshCrystals(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const stepX = 22;
  const stepY = 19;
  const rows = Math.ceil(h / stepY) + 1;
  const cols = Math.ceil(w / stepX) + 1;

  for (let r = 0; r < rows; r++) {
    const yBase = r * stepY;
    const xOffset = (r % 2) * (stepX * 0.5);
    for (let c = 0; c < cols; c++) {
      const x = c * stepX + xOffset;
      const u = x / w;
      if (u < 0.22) continue;

      const wave =
        Math.sin(x * 0.028 + yBase * 0.018 - t * 2.1) * 0.5 +
        Math.cos(x * 0.015 - yBase * 0.032 + t * 1.35) * 0.5;
      const norm = (wave + 1) * 0.5;
      const rightBias = Math.min(1, (u - 0.22) * 1.6);
      const isPeak = norm > 0.78;
      const rgb = isPeak ? pal.accent : norm > 0.52 ? pal.primary : pal.secondary;
      const y = yBase + wave * 3.2;

      dot(ctx, x, y, (isPeak ? 1.75 : 0.95) + norm * 0.65, rgb, rightBias * (0.16 + Math.pow(norm, 1.5) * 0.72));
    }
  }
}

/** POWER 01: Stacked forward kinetic dotted chevrons surging rightward with raw torque */
function drawPowerChevrons(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const groups = 10;
  const armDots = 15;
  const cy = h * 0.54;
  const halfH = h * 0.42;

  for (let g = 0; g < groups; g++) {
    const p = (g / groups + t * 0.22) % 1;
    const tipX = w * (0.16 + p * 0.96);
    const fade = Math.min(1, p * 4.0) * Math.min(1, (1 - p) * 3.2);
    const isAccent = g % 3 === 0;
    const rgb = isAccent ? pal.accent : g % 2 === 0 ? pal.primary : pal.secondary;

    for (let d = 0; d < armDots; d++) {
      const f = d / (armDots - 1);
      const dx = -f * 78;
      const dy = f * halfH;
      const size = (isAccent ? 1.58 : 1.1) + (1 - f) * 0.72;
      const alpha = fade * (1 - f * 0.62) * (isAccent ? 0.92 : 0.68);
      dot(ctx, tipX + dx, cy - dy, size, rgb, alpha);
      if (d > 0) dot(ctx, tipX + dx, cy + dy, size, rgb, alpha);
    }
  }
}

/** POWER 02: Precision rotating 3D dotted geometric turbine / hexagon rings */
function drawPowerTurbine(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const cx = w * 0.74;
  const cy = h * 0.56;
  const layers = 8;
  const sides = 6;
  const maxR = Math.max(w, h) * 0.56;

  for (let l = 0; l < layers; l++) {
    const lFrac = (l + 1) / layers;
    const rad = maxR * (0.16 + lFrac * 0.88);
    const rot = t * (0.28 + (1 - lFrac) * 0.34) * (l % 2 === 0 ? 1 : -1);
    const isAccent = l === 2 || l === 6;
    const rgb = isAccent ? pal.accent : l % 2 === 0 ? pal.primary : pal.secondary;
    const dotsPerEdge = 6 + l;

    for (let s = 0; s < sides; s++) {
      const a0 = rot + (s / sides) * Math.PI * 2;
      const a1 = rot + ((s + 1) / sides) * Math.PI * 2;
      const x0 = cx + Math.cos(a0) * rad;
      const y0 = cy + Math.sin(a0) * rad * 0.82;
      const x1 = cx + Math.cos(a1) * rad;
      const y1 = cy + Math.sin(a1) * rad * 0.82;

      for (let d = 0; d < dotsPerEdge; d++) {
        const f = d / dotsPerEdge;
        const x = x0 + (x1 - x0) * f;
        const y = y0 + (y1 - y0) * f;
        if (x < -6 || x > w + 6 || y < -6 || y > h + 6) continue;
        const leftMask = Math.min(1, Math.max(0.16, (x / w) * 1.2));
        dot(ctx, x, y, (isAccent ? 1.55 : 1.0) + (1 - lFrac) * 0.45, rgb, leftMask * (isAccent ? 0.92 : 0.56));
      }
    }
  }
}

/** POWER 03: Vertical precision energy matrix bars pulsing rhythmically */
function drawPowerBars(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const cols = 28;
  const rows = 15;
  const startX = w * 0.24;
  const spanX = w * 0.74;
  const stepY = 12;
  const baseY = h * 0.88;

  for (let c = 0; c < cols; c++) {
    const u = c / (cols - 1);
    const x = startX + u * spanX;
    const wave =
      0.5 +
      0.32 * Math.sin(u * Math.PI * 3.4 - t * 2.5) +
      0.18 * Math.cos(u * Math.PI * 7.2 + t * 1.8);
    const maxRow = Math.max(2, Math.round(wave * rows));

    for (let r = 0; r < maxRow; r++) {
      const rFrac = r / rows;
      const y = baseY - r * stepY;
      const isPeak = r >= maxRow - 2;
      const rgb = isPeak ? pal.accent : r > rows * 0.55 ? pal.secondary : pal.primary;
      const alpha = (0.2 + rFrac * 0.65) * (isPeak ? 1.0 : 0.78) * Math.min(1, 0.28 + u * 0.95);
      dot(ctx, x, y, isPeak ? 1.65 : 1.2, rgb, alpha);
    }
  }
}

/** RECHARGE 01: Traveling rhythmic charge-pulse waveform surging across fine horizon lines */
function drawRechargePulse(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const layers = 9;
  const cols = 82;
  const centerY = h * 0.56;

  for (let l = 0; l < layers; l++) {
    const offset = (l - (layers - 1) * 0.5) * 14;
    const isCenter = l === Math.floor(layers / 2);
    const isAccent = isCenter || l === 2 || l === 6;
    const rgb = isCenter ? pal.accent : isAccent ? pal.primary : pal.secondary;

    for (let c = 0; c < cols; c++) {
      const u = c / (cols - 1);
      const x = w * (0.1 + u * 0.92);
      const dist = ((u - (t * 0.24) % 1) + 1.5) % 1 - 0.5;
      const spike = Math.exp(-Math.pow(dist * 11.5, 2)) * Math.sin(dist * 46) * (h * 0.22);
      const gentle = Math.sin(u * Math.PI * 3.0 - t * 1.4 + l * 0.45) * 8;
      const y = centerY + offset + spike * (1 - Math.abs(l - 4) * 0.14) + gentle;

      const energy = Math.min(1, Math.abs(spike) / (h * 0.12));
      const leftMask = Math.min(1, Math.max(0.18, (u - 0.08) * 1.6));
      const alpha = leftMask * ((isCenter ? 0.48 : 0.22) + energy * 0.55);
      dot(ctx, x, y, (isCenter ? 1.4 : 0.95) + energy * 0.85, rgb, alpha);
    }
  }
}

/** RECHARGE 02: Sweeping magnetic dipole arcs flowing continuously pole to pole */
function drawRechargeArcs(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, pal: CardDotPalette): void {
  const p0x = w * 0.34;
  const p0y = h * 0.88;
  const p1x = w * 0.92;
  const p1y = h * 0.28;
  const mx = (p0x + p1x) * 0.5;
  const my = (p0y + p1y) * 0.5;
  const nx = -(p1y - p0y);
  const ny = p1x - p0x;
  const nLen = Math.hypot(nx, ny) || 1;
  const ux = nx / nLen;
  const uy = ny / nLen;

  const arcs = 11;
  const steps = 46;
  for (let a = 0; a < arcs; a++) {
    const spread = ((a / (arcs - 1)) * 2 - 1) * h * 0.58;
    const isAccent = a === 2 || a === 5 || a === 8;
    const rgb = isAccent ? pal.accent : a % 2 === 0 ? pal.primary : pal.secondary;
    const cx = mx + ux * spread;
    const cy = my + uy * spread;

    for (let s = 0; s < steps; s++) {
      const f = (s / steps + t * (0.2 + (a % 3) * 0.03) * (a % 2 === 0 ? 1 : -1) + 10) % 1;
      const inv = 1 - f;
      const x = inv * inv * p0x + 2 * inv * f * cx + f * f * p1x;
      const y = inv * inv * p0y + 2 * inv * f * cy + f * f * p1y;
      if (x < -6 || x > w + 6 || y < -6 || y > h + 6) continue;
      const fade = Math.sin(f * Math.PI);
      dot(ctx, x, y, (isAccent ? 1.45 : 0.95) + fade * 0.65, rgb, fade * (isAccent ? 0.88 : 0.52));
    }
  }
}

interface CardDotInstance {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  variant: CardDotVariant;
  cardEl: HTMLElement;
  visible: boolean;
  hovered: boolean;
  width: number;
  height: number;
  phase: number;
}

export class CardDotAnimator {
  private instances: CardDotInstance[] = [];
  private rafId: number | null = null;
  private lastTs = 0;
  private flavor: FlavorSlug = 'burst';
  private reducedMotion = false;
  private intersectionObs: IntersectionObserver | null = null;
  private resizeObs: ResizeObserver | null = null;

  constructor() {
    this.reducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (typeof IntersectionObserver !== 'undefined') {
      this.intersectionObs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const inst = this.instances.find((item) => item.cardEl === entry.target);
            if (inst) inst.visible = entry.isIntersecting;
          }
        },
        { threshold: 0.05 }
      );
    }

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const inst = this.instances.find((item) => item.cardEl === entry.target);
          if (inst) this.sizeCanvas(inst);
        }
      });
    }
  }

  private sizeCanvas(inst: CardDotInstance): void {
    const rect = inst.cardEl.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    inst.width = w;
    inst.height = h;
    inst.canvas.width = Math.round(w * dpr);
    inst.canvas.height = Math.round(h * dpr);
    inst.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.reducedMotion) this.renderOne(inst);
  }

  private renderOne(inst: CardDotInstance): void {
    const { ctx, width: w, height: h, variant, phase } = inst;
    if (w <= 1 || h <= 1) return;
    ctx.clearRect(0, 0, w, h);
    const pal = CARD_DOT_PALETTES[this.flavor] ?? CARD_DOT_PALETTES.burst;

    switch (variant) {
      case 'wave':
        drawWaveRibbon(ctx, w, h, phase, pal);
        break;
      case 'orbit':
        drawOrbitalVortex(ctx, w, h, phase, pal);
        break;
      case 'grid':
        drawPerspectiveGrid(ctx, w, h, phase, pal);
        break;
      case 'burst-nova':
        drawBurstNova(ctx, w, h, phase, pal);
        break;
      case 'cola-helix':
        drawColaHelix(ctx, w, h, phase, pal);
        break;
      case 'cola-cascade':
        drawColaCascade(ctx, w, h, phase, pal);
        break;
      case 'refresh-ripples':
        drawRefreshRipples(ctx, w, h, phase, pal);
        break;
      case 'refresh-tide':
        drawRefreshTide(ctx, w, h, phase, pal);
        break;
      case 'refresh-crystals':
        drawRefreshCrystals(ctx, w, h, phase, pal);
        break;
      case 'power-chevrons':
        drawPowerChevrons(ctx, w, h, phase, pal);
        break;
      case 'power-turbine':
        drawPowerTurbine(ctx, w, h, phase, pal);
        break;
      case 'power-bars':
        drawPowerBars(ctx, w, h, phase, pal);
        break;
      case 'recharge-pulse':
        drawRechargePulse(ctx, w, h, phase, pal);
        break;
      case 'recharge-arcs':
        drawRechargeArcs(ctx, w, h, phase, pal);
        break;
    }
  }

  private tick = (ts: number): void => {
    const dt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
    this.lastTs = ts;

    for (const inst of this.instances) {
      if (!inst.visible) continue;
      inst.phase += dt * (inst.hovered ? 1.85 : 1.0);
      this.renderOne(inst);
    }

    this.rafId = window.requestAnimationFrame(this.tick);
  };

  setFlavor(slug: FlavorSlug): void {
    this.flavor = slug;
    for (const inst of this.instances) {
      this.renderOne(inst);
    }
  }

  mount(cards: Array<{ cardEl: HTMLElement; canvas: HTMLCanvasElement; variant: CardDotVariant }>): void {
    this.clear();
    cards.forEach((item, idx) => {
      const ctx = item.canvas.getContext('2d');
      if (!ctx) return;

      const inst: CardDotInstance = {
        canvas: item.canvas,
        ctx,
        variant: item.variant,
        cardEl: item.cardEl,
        visible: true,
        hovered: false,
        width: 0,
        height: 0,
        phase: idx * 1.15,
      };

      item.cardEl.addEventListener('pointerenter', () => {
        inst.hovered = true;
      });
      item.cardEl.addEventListener('pointerleave', () => {
        inst.hovered = false;
      });

      this.instances.push(inst);
      this.sizeCanvas(inst);
      this.intersectionObs?.observe(item.cardEl);
      this.resizeObs?.observe(item.cardEl);
      this.renderOne(inst);
    });

    if (!this.reducedMotion && this.rafId === null && this.instances.length > 0) {
      this.lastTs = 0;
      this.rafId = window.requestAnimationFrame(this.tick);
    }
  }

  clear(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    for (const inst of this.instances) {
      this.intersectionObs?.unobserve(inst.cardEl);
      this.resizeObs?.unobserve(inst.cardEl);
    }
    this.instances = [];
  }
}
