import * as THREE from 'three';
import { FLAVORS, type FlavorSlug } from '../core/flavors';

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fg: string,
  bg: string,
  seed: number
): void {
  const rand = seededRandom(seed);
  drawRoundedRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = bg;
  ctx.fill();

  ctx.fillStyle = fg;
  let cursor = x + 16;
  const end = x + w - 16;
  while (cursor < end - 6) {
    const bw = 2 + Math.floor(rand() * 5);
    const gap = 2 + Math.floor(rand() * 4);
    ctx.fillRect(cursor, y + 12, bw, h - 34);
    cursor += bw + gap;
  }

  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('6 161100 033018', x + w / 2, y + h - 8);
}

function drawNutritionAndInfoBack(
  ctx: CanvasRenderingContext2D,
  slug: FlavorSlug,
  centerX: number,
  height: number
): void {
  const cfg = FLAVORS[slug];
  const isLight = slug === 'refresh';
  const ink = isLight ? '#053b4a' : '#fff6ea';
  const inkMuted = isLight ? 'rgba(5, 59, 74, 0.72)' : 'rgba(255, 246, 234, 0.74)';
  const rule = isLight ? 'rgba(5, 59, 74, 0.24)' : 'rgba(255, 246, 234, 0.26)';
  const panelBg = isLight ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.26)';

  const panelW = 540;
  const panelH = 660;
  const left = centerX - panelW / 2;
  const top = (height - panelH) / 2;

  drawRoundedRect(ctx, left, top, panelW, panelH, 24);
  ctx.fillStyle = panelBg;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = rule;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = cfg.labelAccentHex;
  ctx.font = '700 22px "DM Sans", sans-serif';
  ctx.fillText('KENAFRIC BEVERAGES & BOTTLERS', left + 38, top + 58);

  ctx.fillStyle = ink;
  ctx.font = '800 38px "Barlow Condensed", sans-serif';
  ctx.fillText(`${cfg.name.toUpperCase()} · NOTES`, left + 38, top + 114);

  ctx.fillStyle = inkMuted;
  ctx.font = '500 23px "DM Sans", sans-serif';
  const noteLines =
    slug === 'burst'
      ? ['Packed with Zinc & Vitamin C to fight', 'tiredness and fatigue.', 'Best served chilled. 400 ml PET.']
      : slug === 'cola-boost'
        ? ['Infused with Ginseng & B vitamins', 'for vitality and sharp energy.', 'Best served chilled. 400 ml PET.']
        : ['Infused with Himalayan salt', 'electrolytes for fluid balance.', 'Best served chilled. 400 ml PET.'];

  noteLines.forEach((line, i) => {
    ctx.fillText(line, left + 38, top + 160 + i * 32);
  });

  // Divider
  ctx.strokeStyle = rule;
  ctx.beginPath();
  ctx.moveTo(left + 38, top + 268);
  ctx.lineTo(left + panelW - 38, top + 268);
  ctx.stroke();

  // Launch Specs table
  ctx.fillStyle = ink;
  ctx.font = '700 24px "DM Sans", sans-serif';
  ctx.fillText('TYPICAL SERVING SPECS', left + 38, top + 312);

  const rows: [string, string][] = [
    ['Format', cfg.specs.volume],
    ['Energy (100 ml)', cfg.specs.energy],
    ['Caffeine (400 ml)', cfg.specs.caffeine],
    ['Key Boost', cfg.specs.keyBoost],
    ['Status', cfg.statusLabel],
  ];

  rows.forEach(([label, val], idx) => {
    const ry = top + 362 + idx * 44;
    ctx.fillStyle = inkMuted;
    ctx.font = '500 21px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, left + 38, ry);

    ctx.fillStyle = ink;
    ctx.font = '700 21px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(val, left + panelW - 38, ry);

    if (idx < rows.length - 1) {
      ctx.strokeStyle = rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left + 38, ry + 14);
      ctx.lineTo(left + panelW - 38, ry + 14);
      ctx.stroke();
    }
  });

  // Barcode bottom
  drawBarcode(
    ctx,
    left + 125,
    top + panelH - 110,
    290,
    82,
    isLight ? '#053b4a' : '#111111',
    isLight ? '#ffffff' : '#fff8ec',
    slug.length * 913
  );
}

/**
 * Wraps the back panel across the seam at x=0 and x=width so the back of the
 * cylindrical can shows crisp seamless editorial info when rotated 180°.
 */
export function createFlavorLabelTexture(
  slug: FlavorSlug,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const cfg = FLAVORS[slug];
  const rand = seededRandom(slug === 'burst' ? 11 : slug === 'cola-boost' ? 23 : 37);

  // 1. Background gradient
  if (slug === 'burst') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#9f001d');
    grad.addColorStop(0.28, '#e3122b');
    grad.addColorStop(0.5, '#ff6200');
    grad.addColorStop(0.72, '#e3122b');
    grad.addColorStop(1, '#9f001d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Sunburst diagonal rays around front center (x = 1024)
    ctx.save();
    ctx.translate(width / 2, height * 0.48);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 900, a, a + 0.14);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 227, 77, 0.14)' : 'rgba(255, 145, 0, 0.1)';
      ctx.fill();
    }
    ctx.restore();

    // Sweeping wave ribbons
    ctx.beginPath();
    ctx.moveTo(0, 790);
    ctx.bezierCurveTo(420, 650, 760, 880, 1024, 720);
    ctx.bezierCurveTo(1320, 560, 1620, 810, 2048, 790);
    ctx.lineTo(2048, 1024);
    ctx.lineTo(0, 1024);
    ctx.closePath();
    ctx.fillStyle = '#ffe34d';
    ctx.globalAlpha = 0.2;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Stylized citrus slices flanking the logo
    for (const [cx, cy, r] of [
      [690, 320, 84],
      [1365, 675, 96],
    ]) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = '#ff9d00';
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#fff5d6';
      ctx.stroke();
      for (let s = 0; s < 8; s++) {
        const ang = (s / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang) * (r - 12), Math.sin(ang) * (r - 12));
        ctx.strokeStyle = 'rgba(255, 245, 214, 0.65)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (slug === 'cola-boost') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#0f0403');
    grad.addColorStop(0.32, '#240a05');
    grad.addColorStop(0.5, '#681b0c');
    grad.addColorStop(0.68, '#240a05');
    grad.addColorStop(1, '#0f0403');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Dynamic diagonal lightning/speed bands
    ctx.save();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 165, 31, 0.14)' : 'rgba(230, 57, 70, 0.13)';
      ctx.beginPath();
      ctx.moveTo(480 + i * 165, 0);
      ctx.lineTo(540 + i * 165, 0);
      ctx.lineTo(420 + i * 165, height);
      ctx.lineTo(360 + i * 165, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Precision amber horizontal trim bands
    ctx.fillStyle = '#ffa51f';
    ctx.fillRect(0, 88, width, 10);
    ctx.fillRect(0, 926, width, 10);
    ctx.fillStyle = 'rgba(255, 240, 220, 0.25)';
    ctx.fillRect(0, 106, width, 3);
    ctx.fillRect(0, 915, width, 3);
  } else {
    // Refresh
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#e8fff8');
    grad.addColorStop(0.45, '#9bf0dc');
    grad.addColorStop(1, '#3bc5d4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Sweeping botanical waves
    ctx.beginPath();
    ctx.moveTo(0, 260);
    ctx.bezierCurveTo(512, 120, 1024, 380, 1536, 200);
    ctx.bezierCurveTo(1760, 120, 1920, 220, 2048, 260);
    ctx.lineTo(2048, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 740);
    ctx.bezierCurveTo(460, 620, 980, 860, 1480, 700);
    ctx.bezierCurveTo(1740, 610, 1910, 700, 2048, 740);
    ctx.lineTo(2048, 1024);
    ctx.lineTo(0, 1024);
    ctx.closePath();
    ctx.fillStyle = 'rgba(5, 59, 74, 0.12)';
    ctx.fill();

    // Stylized mint leaf accents
    const drawLeaf = (lx: number, ly: number, rot: number, scale: number) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.moveTo(0, -90);
      ctx.bezierCurveTo(60, -40, 60, 50, 0, 95);
      ctx.bezierCurveTo(-60, 50, -60, -40, 0, -90);
      ctx.fillStyle = '#00a37a';
      ctx.globalAlpha = 0.28;
      ctx.fill();
      ctx.strokeStyle = '#053b4a';
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.moveTo(0, -76);
      ctx.lineTo(0, 88);
      ctx.stroke();
      ctx.restore();
    };
    drawLeaf(680, 310, -0.55, 1.15);
    drawLeaf(1375, 650, 0.65, 1.3);
    drawLeaf(1310, 285, 0.9, 0.72);
  }

  // 2. Decorative rising fizz bubbles across label
  const bubbleCount = slug === 'cola-boost' ? 140 : slug === 'refresh' ? 54 : 85;
  for (let i = 0; i < bubbleCount; i++) {
    const bx = rand() * width;
    const by = rand() * height;
    const br = slug === 'cola-boost' ? 3 + rand() * 14 : slug === 'refresh' ? 10 + rand() * 34 : 5 + rand() * 22;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle =
      slug === 'refresh' ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.1)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle =
      slug === 'refresh' ? 'rgba(5, 59, 74, 0.16)' : 'rgba(255, 255, 255, 0.24)';
    ctx.stroke();
  }

  // 3. Front Hero Brand Lockup (centered at u = 0.5 -> x = 1024)
  const fx = width / 2;

  // Top manufacturer lockup
  ctx.textAlign = 'center';
  ctx.fillStyle = cfg.labelInkHex;
  ctx.globalAlpha = 0.9;
  ctx.font = '700 26px "DM Sans", sans-serif';
  ctx.fillText('KENAFRIC BEVERAGES & BOTTLERS', fx, 196);
  ctx.globalAlpha = 1;

  // Subtle divider line
  ctx.fillStyle = cfg.labelAccentHex;
  ctx.fillRect(fx - 86, 224, 172, 5);

  if (slug === 'burst') {
    ctx.save();
    ctx.translate(fx, 505);
    ctx.transform(1, -0.035, -0.11, 1, 0, 0);
    ctx.font = 'italic 800 228px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.lineWidth = 14;
    ctx.strokeStyle = '#750012';
    ctx.strokeText('BURST', 0, 10);

    ctx.fillStyle = '#ffe34d';
    ctx.fillText('BURST', 8, 8);

    ctx.fillStyle = '#fff8ec';
    ctx.fillText('BURST', 0, 0);
    ctx.restore();
  } else if (slug === 'cola-boost') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '800 184px "Barlow Condensed", sans-serif';
    ctx.fillStyle = '#fff0dc';
    ctx.fillText('COLA', fx, 412);

    // Bold accent bar framing BOOST
    drawRoundedRect(ctx, fx - 210, 500, 420, 128, 16);
    ctx.fillStyle = '#ffa51f';
    ctx.fill();

    ctx.font = '800 140px "Barlow Condensed", sans-serif';
    ctx.fillStyle = '#180705';
    ctx.fillText('BOOST', fx, 568);
  } else {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '800 188px "Barlow Condensed", sans-serif';
    ctx.fillStyle = '#053b4a';
    ctx.fillText('Refresh', fx, 492);

    ctx.fillStyle = '#00a37a';
    ctx.fillRect(fx - 150, 598, 300, 7);
  }

  // Front tagline
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = cfg.labelInkHex;
  ctx.font = '600 32px "DM Sans", sans-serif';
  ctx.fillText(cfg.tagline, fx, 728);

  // Clean unboxed spec footer on front face
  ctx.fillStyle = cfg.labelAccentHex;
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('330 mL  ·  SPARKLING  ·  COMING SOON', fx, 822);

  // Subtle rim shadow top & bottom so label integrates into aluminum shoulders
  const topShade = ctx.createLinearGradient(0, 0, 0, 72);
  topShade.addColorStop(0, 'rgba(0,0,0,0.28)');
  topShade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topShade;
  ctx.fillRect(0, 0, width, 72);

  const botShade = ctx.createLinearGradient(0, height - 72, 0, height);
  botShade.addColorStop(0, 'rgba(0,0,0,0)');
  botShade.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = botShade;
  ctx.fillRect(0, height - 72, width, 72);

  // 4. Back info panel centered across the UV seam (x = 0 and x = width)
  drawNutritionAndInfoBack(ctx, slug, 0, height);
  drawNutritionAndInfoBack(ctx, slug, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates crisp 2048x640 wrap labels matching the existing STEAM 400 ml PET bottles
 * (Power, Recharge, Original) aligned identically to the PDF layout (front lockup at u = 0.215).
 */
export function createExistingSteamLabelTexture(
  slug: 'power' | 'recharge' | 'original',
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const width = 2048;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(slug === 'power' ? 101 : slug === 'recharge' ? 202 : 303);

  // 1. Authentic background finish matching the reference photo
  if (slug === 'power') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#0d0d10');
    grad.addColorStop(0.5, '#19191d');
    grad.addColorStop(1, '#0b0b0e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle carbon/spark micro-speckle texture
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = rand() > 0.85 ? 'rgba(254, 244, 88, 0.14)' : 'rgba(255, 255, 255, 0.08)';
      const s = 1 + rand() * 2.2;
      ctx.fillRect(rand() * width, rand() * height, s, s);
    }

    // Diagonal lightning energy flashes
    ctx.strokeStyle = 'rgba(254, 244, 88, 0.2)';
    ctx.lineWidth = 4;
    for (const bx of [620, 1520]) {
      ctx.beginPath();
      ctx.moveTo(bx + 20, 40);
      ctx.lineTo(bx - 35, 310);
      ctx.lineTo(bx + 15, 310);
      ctx.lineTo(bx - 40, 600);
      ctx.stroke();
    }
  } else if (slug === 'recharge') {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#c23210');
    grad.addColorStop(0.28, '#e85020');
    grad.addColorStop(0.65, '#d43a15');
    grad.addColorStop(1, '#b82c0e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Dynamic fiery diagonal slash & spark texture
    ctx.fillStyle = 'rgba(254, 244, 88, 0.14)';
    for (const sx of [560, 1460]) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 85, 0);
      ctx.lineTo(sx - 45, height);
      ctx.lineTo(sx - 130, height);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 224, 150, 0.16)' : 'rgba(90, 15, 5, 0.16)';
      ctx.beginPath();
      ctx.arc(rand() * width, rand() * height, 1.5 + rand() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Original: brushed icy silver-cyan metallic wrap
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#8fe2f0');
    grad.addColorStop(0.32, '#5cc3d9');
    grad.addColorStop(0.68, '#7ad5e6');
    grad.addColorStop(1, '#4ab1cc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Horizontal brushed metallic shimmer streaks
    for (let y = 0; y < height; y += 2) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 255, 255, 0.1)' : 'rgba(16, 43, 122, 0.06)';
      ctx.fillRect(0, y, width, 1.5);
    }
    // Deep cobalt accent side bands
    for (const bx of [630, 1520]) {
      ctx.fillStyle = 'rgba(16, 43, 122, 0.16)';
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 70, 0);
      ctx.lineTo(bx - 20, height);
      ctx.lineTo(bx - 90, height);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Silver metallic top & bottom shrink-sleeve trim strips (exact match to photo!)
  const trimGrad = ctx.createLinearGradient(0, 0, width, 0);
  trimGrad.addColorStop(0, '#c8ced8');
  trimGrad.addColorStop(0.35, '#f2f5f9');
  trimGrad.addColorStop(0.65, '#b6beca');
  trimGrad.addColorStop(1, '#e6ebf2');
  ctx.fillStyle = trimGrad;
  ctx.fillRect(0, 0, width, 32);
  ctx.fillRect(0, height - 28, width, 28);

  // Subtle dark-ink formula text along top metallic strip
  const topText =
    slug === 'power'
      ? 'WITH TAURINE PLUS B VITAMINS'
      : slug === 'recharge'
        ? 'WITH VITAMINS AND MAGNESIUM'
        : 'CLASSIC ENERGY FORMULA · 400ML';
  ctx.fillStyle = '#181c26';
  ctx.font = '700 18px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(topText, 440, 17);
  ctx.fillText(topText, 1360, 17);

  // Helper drawing the signature vertical rotated STEAM + flavor ribbon + ENERGY DRINK lockup
  const drawFrontLockup = (cx: number) => {
    ctx.save();
    ctx.translate(cx, height / 2 + 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Bold STEAM wordmark (matches real bottle vertical orientation!)
    ctx.font = 'italic 800 146px "Barlow Condensed", sans-serif';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 22;
    ctx.strokeStyle = slug === 'power' ? '#050506' : '#1b1d4c';
    ctx.strokeText('STEAM', 0, -56);
    ctx.fillStyle = slug === 'original' ? '#f4f8ff' : '#ffffff';
    ctx.fillText('STEAM', 0, -56);

    // Tilted ribbon banner for flavor name
    const ribbonColor =
      slug === 'power' ? '#24242a' : slug === 'recharge' ? '#1b1d4c' : '#102b7a';
    ctx.save();
    ctx.translate(0, 48);
    ctx.transform(1, 0, -0.16, 1, 0, 0);
    drawRoundedRect(ctx, -206, -34, 412, 68, 12);
    ctx.fillStyle = ribbonColor;
    ctx.fill();
    if (slug === 'power') {
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fef458';
      ctx.stroke();
    }

    const labelText = slug.toUpperCase();
    ctx.font = 'italic 800 62px "Barlow Condensed", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(labelText, 0, 3);
    ctx.restore();

    // ENERGY DRINK yellow vertical sub-line
    ctx.font = 'italic 800 40px "Barlow Condensed", sans-serif';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#141720';
    ctx.strokeText('ENERGY DRINK', 0, 108);
    ctx.fillStyle = '#fef458';
    ctx.fillText('ENERGY DRINK', 0, 108);

    ctx.restore();
  };

  // Place primary lockup right at u = 0.215 (x = 440) so it faces +Z identically to the PDFs!
  drawFrontLockup(440);
  drawFrontLockup(1360);

  // Clean lightning emblem next to Recharge & Power lockups
  if (slug === 'recharge' || slug === 'power') {
    for (const lx of [606, 1526]) {
      ctx.save();
      ctx.translate(lx, height * 0.56);
      ctx.beginPath();
      ctx.moveTo(16, -95);
      ctx.lineTo(-34, 8);
      ctx.lineTo(0, 8);
      ctx.lineTo(-18, 98);
      ctx.lineTo(36, -12);
      ctx.lineTo(4, -12);
      ctx.closePath();
      ctx.fillStyle = slug === 'power' ? '#fef458' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#1b1d4c';
      ctx.stroke();
      ctx.restore();
    }
  }

  // Dark/light info panel between the two front faces (x = 760..1120)
  const panelBg =
    slug === 'power'
      ? 'rgba(10, 10, 12, 0.88)'
      : slug === 'recharge'
        ? 'rgba(110, 24, 6, 0.86)'
        : 'rgba(14, 38, 104, 0.86)';
  drawRoundedRect(ctx, 748, 66, 370, 508, 14);
  ctx.fillStyle = panelBg;
  ctx.fill();
  ctx.strokeStyle = slug === 'original' ? 'rgba(111, 214, 234, 0.4)' : 'rgba(254, 244, 88, 0.36)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fef458';
  ctx.font = '800 28px "Barlow Condensed", sans-serif';
  ctx.fillText(
    slug === 'power'
      ? 'TAURINE + B VITAMINS'
      : slug === 'recharge'
        ? 'VITAMINS & MAGNESIUM'
        : 'CLASSIC FORMULA',
    933,
    120
  );

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = '600 18px "DM Sans", sans-serif';
  const copyLines =
    slug === 'power'
      ? ['Built for bold drive & stamina.', 'Carbonated Water, Sugar,', 'Taurine, Caffeine, B3, B5, B6, B12.', 'Store in a cool dry place.', 'Best served chilled.']
      : slug === 'recharge'
        ? ['Unlock your potential daily.', 'Carbonated Water, Sugar,', 'Magnesium, Vit C & B Vitamins.', 'Store in a cool dry place.', 'Best served chilled.']
        : ['The crisp original blue energy.', 'Carbonated Water, Sugar,', 'Caffeine, Taurine & B Vitamins.', 'Store in a cool dry place.', 'Best served chilled.'];
  copyLines.forEach((line, i) => {
    ctx.fillText(line, 933, 184 + i * 36);
  });

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 38px "Barlow Condensed", sans-serif';
  ctx.fillText('400ml', 933, 470);
  ctx.font = '600 15px "DM Sans", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('KENAFRIC BEVERAGES · PRODUCT OF KENYA', 933, 514);

  // Far-right nutrition & barcode strip (x = 1660..1990)
  drawRoundedRect(ctx, 1665, 86, 330, 468, 12);
  ctx.fillStyle = panelBg;
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fef458';
  ctx.font = '700 18px "DM Sans", sans-serif';
  ctx.fillText('NUTRITION (per 100 ml)', 1692, 130);

  const nutRows: [string, string][] =
    slug === 'power'
      ? [
          ['Energy', '180 kJ / 43 kcal'],
          ['Carbohydrate', '10.6 g'],
          ['Caffeine', '30 mg'],
          ['Niacin (B3)', '8.0 mg'],
          ['Vitamin B6', '2.0 mg'],
          ['Vitamin B12', '2.0 µg'],
        ]
      : slug === 'recharge'
        ? [
            ['Energy', '182 kJ / 43 kcal'],
            ['Carbohydrate', '11 g'],
            ['Caffeine', '30 mg'],
            ['Magnesium', 'Added'],
            ['Vitamin B3', '8.0 mg'],
            ['Vitamin B6', '2.0 mg'],
          ]
        : [
            ['Energy', '182 kJ / 43 kcal'],
            ['Carbohydrate', '10.8 g'],
            ['Caffeine', '30 mg'],
            ['Taurine', '0.03%'],
            ['Vitamin B3', '8.0 mg'],
            ['Vitamin B12', '2.0 µg'],
          ];

  nutRows.forEach(([k, v], i) => {
    const ry = 178 + i * 38;
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '500 16px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(k, 1692, ry);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(v, 1968, ry);
  });

  drawBarcode(
    ctx,
    1705,
    438,
    250,
    80,
    '#111111',
    '#ffffff',
    slug === 'power' ? 511 : slug === 'recharge' ? 612 : 713
  );

  // Small 400ml badge on far left margin (matching the real label edge!)
  ctx.fillStyle = slug === 'original' ? '#102b7a' : '#ffffff';
  ctx.font = '800 32px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('400ml', 102, height - 74);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a tileable grayscale condensation droplet bump & roughness map
 * so chilled aluminum glistens realistically under directional & rim lighting.
 */
export function createCondensationTextures(): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const width = 1024;
  const height = 1024;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;

  // Base slightly misted cold PET surface
  bCtx.fillStyle = '#080808';
  bCtx.fillRect(0, 0, width, height);
  rCtx.fillStyle = '#707070'; // ~0.44 frosted base between droplets
  rCtx.fillRect(0, 0, width, height);

  const rand = seededRandom(777);

  // Subtle horizontal/random chill mist patches
  for (let i = 0; i < 160; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 18 + rand() * 52;
    const mist = rCtx.createRadialGradient(x, y, 2, x, y, r);
    mist.addColorStop(0, 'rgba(150, 150, 150, 0.28)');
    mist.addColorStop(1, 'rgba(112, 112, 112, 0)');
    rCtx.fillStyle = mist;
    rCtx.beginPath();
    rCtx.arc(x, y, r, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Dense fine cold micro-beads (signature drenched look on STEAM bottles)
  for (let i = 0; i < 2400; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 1.6 + rand() * 3.8;
    const grad = bCtx.createRadialGradient(x - r * 0.28, y - r * 0.28, r * 0.08, x, y, r);
    grad.addColorStop(0, '#f0f0f0');
    grad.addColorStop(0.65, '#8c8c8c');
    grad.addColorStop(1, '#080808');
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();

    // Water beads are mirror-smooth compared to misted PET
    rCtx.fillStyle = '#141414';
    rCtx.beginPath();
    rCtx.arc(x, y, r * 0.92, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Medium domed water drops across neck & shoulder
  for (let i = 0; i < 260; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 4.2 + rand() * 6.5;
    const sx = 0.86 + rand() * 0.28;
    const sy = 1.0 + rand() * 0.34;
    const grad = bCtx.createRadialGradient(x - r * 0.22, y - r * 0.22, 0.5, x, y, r * sy);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.68, '#b8b8b8');
    grad.addColorStop(1, '#080808');
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.ellipse(x, y, r * sx, r * sy, 0, 0, Math.PI * 2);
    bCtx.fill();

    rCtx.fillStyle = '#0a0a0a';
    rCtx.beginPath();
    rCtx.ellipse(x, y, r * sx * 0.95, r * sy * 0.95, 0, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Larger gravity-pulled beads with subtle run trails
  for (let i = 0; i < 42; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 7.5 + rand() * 8.5;
    const trail = 24 + rand() * 68;

    const tGrad = bCtx.createLinearGradient(x, y - trail, x, y);
    tGrad.addColorStop(0, 'rgba(8,8,8,0)');
    tGrad.addColorStop(1, 'rgba(205,205,205,0.72)');
    bCtx.fillStyle = tGrad;
    bCtx.fillRect(x - r * 0.24, y - trail, r * 0.48, trail);

    const grad = bCtx.createRadialGradient(x - r * 0.2, y - r * 0.15, 0.6, x, y, r * 1.25);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.65, '#c2c2c2');
    grad.addColorStop(1, '#080808');
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.ellipse(x, y, r * 0.85, r * 1.28, 0, 0, Math.PI * 2);
    bCtx.fill();

    rCtx.fillStyle = '#060606';
    rCtx.beginPath();
    rCtx.ellipse(x, y, r * 0.82, r * 1.22, 0, 0, Math.PI * 2);
    rCtx.fill();
    rCtx.fillRect(x - r * 0.2, y - trail, r * 0.4, trail);
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);
  roughnessMap.needsUpdate = true;

  return { bumpMap, roughnessMap };
}

/**
 * Generates a fine brushed aluminum texture for the lid, rim, and base chime.
 */
export function createBrushedMetalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(404);

  ctx.fillStyle = '#cfd4dc';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const shade = 190 + Math.floor(rand() * 45);
    ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
    ctx.fillRect(0, y, size, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial contact shadow disc texture beneath the hero can.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  grad.addColorStop(0.48, 'rgba(0, 0, 0, 0.24)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a stylized citrus wedge cross-section texture for Burst garnishes.
 */
export function createCitrusTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#ff6b00';
  ctx.fillRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(cx, cy, 112, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();

  const segments = 9;
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2 + 0.06;
    const a1 = ((i + 1) / segments) * Math.PI * 2 - 0.06;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 102, a0, a1);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? '#ff9914' : '#ff6d00';
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates paired procedural silk-ribbon textures:
 * - colorMap: longitudinal satin sheen & subtle foil edge pinstripes (scrolled along U)
 * - alphaMap: clean anti-aliased borders with smoothly tapered feathered tips at U=0 and U=1
 */
export function createRibbonTextures(): {
  colorMap: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 64;

  // 1. Satin albedo / metallic highlight texture (tileable seamlessly along U)
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d')!;

  // Deep velvet-satin cylindrical shading across ribbon width (V)
  // Leaves pure white peaks so flavor colors shine richly while folds show real depth
  const vGrad = cCtx.createLinearGradient(0, 0, 0, height);
  vGrad.addColorStop(0.0, '#ffffff');
  vGrad.addColorStop(0.08, '#c8c8c8');
  vGrad.addColorStop(0.28, '#efefef');
  vGrad.addColorStop(0.5, '#b6b6b6');
  vGrad.addColorStop(0.74, '#f4f4f4');
  vGrad.addColorStop(0.92, '#c8c8c8');
  vGrad.addColorStop(1.0, '#ffffff');
  cCtx.fillStyle = vGrad;
  cCtx.fillRect(0, 0, width, height);

  // Subtle woven silk micro-lines along the ribbon length
  for (let y = 5; y < height - 5; y += 3) {
    cCtx.fillStyle = y % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    cCtx.fillRect(0, y, width, 1);
  }

  // Flowing luminous silk sheen streaks repeating seamlessly across U = 0..width
  for (const [cx, span, strength] of [
    [102, 74, 0.28],
    [296, 102, 0.36],
    [452, 62, 0.22],
  ] as [number, number, number][]) {
    const sGrad = cCtx.createLinearGradient(cx - span, 0, cx + span, 0);
    sGrad.addColorStop(0, 'rgba(255,255,255,0)');
    sGrad.addColorStop(0.45, `rgba(255,255,255,${strength})`);
    sGrad.addColorStop(0.55, `rgba(255,255,255,${strength})`);
    sGrad.addColorStop(1, 'rgba(255,255,255,0)');
    cCtx.save();
    cCtx.fillStyle = sGrad;
    cCtx.beginPath();
    cCtx.moveTo(cx - span + 28, 0);
    cCtx.lineTo(cx + span + 28, 0);
    cCtx.lineTo(cx + span - 28, height);
    cCtx.lineTo(cx - span - 28, height);
    cCtx.closePath();
    cCtx.fill();
    cCtx.restore();
  }

  // Crisp stitched satin border pinstripes for crafted sculptural definition
  cCtx.fillStyle = 'rgba(255,255,255,0.85)';
  cCtx.fillRect(0, 1, width, 3);
  cCtx.fillRect(0, height - 4, width, 3);
  cCtx.fillStyle = 'rgba(0,0,0,0.28)';
  cCtx.fillRect(0, 4.5, width, 1.5);
  cCtx.fillRect(0, height - 6, width, 1.5);

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;
  colorMap.needsUpdate = true;

  // 2. Stationary alpha mask (clean edges + smooth silky tip fade at both ends)
  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = width;
  alphaCanvas.height = height;
  const aCtx = alphaCanvas.getContext('2d')!;

  aCtx.fillStyle = '#000000';
  aCtx.fillRect(0, 0, width, height);

  const tipGrad = aCtx.createLinearGradient(0, 0, width, 0);
  tipGrad.addColorStop(0.0, '#000000');
  tipGrad.addColorStop(0.055, '#ffffff');
  tipGrad.addColorStop(0.945, '#ffffff');
  tipGrad.addColorStop(1.0, '#000000');
  aCtx.fillStyle = tipGrad;
  aCtx.fillRect(0, 1, width, height - 2);

  // Soft anti-alias feather on the top and bottom ribbon edges
  const edgeFadeTop = aCtx.createLinearGradient(0, 0, 0, 4);
  edgeFadeTop.addColorStop(0, '#000000');
  edgeFadeTop.addColorStop(1, 'rgba(0,0,0,0)');
  aCtx.fillStyle = edgeFadeTop;
  aCtx.fillRect(0, 0, width, 4);

  const edgeFadeBot = aCtx.createLinearGradient(0, height - 4, 0, height);
  edgeFadeBot.addColorStop(0, 'rgba(0,0,0,0)');
  edgeFadeBot.addColorStop(1, '#000000');
  aCtx.fillStyle = edgeFadeBot;
  aCtx.fillRect(0, height - 4, width, 4);

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.wrapS = THREE.ClampToEdgeWrapping;
  alphaMap.wrapT = THREE.ClampToEdgeWrapping;
  alphaMap.needsUpdate = true;

  return { colorMap, alphaMap };
}

