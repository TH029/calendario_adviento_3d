import * as THREE from 'three';

/**
 * Generates a soft circular radial-gradient texture (never square particles).
 */
export function createSoftCircleTexture(
  innerColor = 'rgba(255, 255, 255, 1)',
  midColor = 'rgba(255, 250, 245, 0.55)',
  outerColor = 'rgba(255, 255, 255, 0)',
  size = 128
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.38, midColor);
  grad.addColorStop(1, outerColor);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a soft winter night sky dome gradient (deep midnight blue to soft lavender/purple).
 */
export function createSkyDomeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#090e24');
  grad.addColorStop(0.26, '#131d46');
  grad.addColorStop(0.46, '#282f68');
  grad.addColorStop(0.62, '#513d7a');
  grad.addColorStop(0.75, '#7c538b');
  grad.addColorStop(0.88, '#4d3666');
  grad.addColorStop(1.0, '#1e1938');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle aurora-like pastel mist bands near horizon
  const mistGrad = ctx.createRadialGradient(256, 305, 10, 256, 305, 210);
  mistGrad.addColorStop(0, 'rgba(244, 184, 212, 0.22)');
  mistGrad.addColorStop(0.55, 'rgba(167, 139, 214, 0.12)');
  mistGrad.addColorStop(1, 'rgba(74, 61, 114, 0)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, 0, 512, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Subtle handmade clay/papercraft dimple bump map for house walls and snow.
 */
export function createClayBumpTexture(scale = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = scale;
  canvas.height = scale;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, scale, scale);

  // Deterministic pseudo-random speckles for organic clay texture
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * scale;
    const y = rand() * scale;
    const r = 1.5 + rand() * 5.5;
    const bright = rand() > 0.5 ? 148 : 108;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${bright}, ${bright}, ${bright}, 0.22)`);
    grad.addColorStop(1, 'rgba(128, 128, 128, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Soft radial ground contact shadow texture.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  return createSoftCircleTexture(
    'rgba(22, 16, 42, 0.52)',
    'rgba(32, 22, 58, 0.22)',
    'rgba(32, 22, 58, 0)',
    256
  );
}

/**
 * Crisp CanvasTexture for each Advent calendar window shutter (1..24).
 */
export function createWindowNumberTexture(
  day: number,
  isSpecialDay24: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 256;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Soft cream-blush clay shutter background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (isSpecialDay24) {
    bg.addColorStop(0, '#ffe8b5');
    bg.addColorStop(0.5, '#f5c77e');
    bg.addColorStop(1, '#dfa455');
  } else if (day % 2 === 0) {
    bg.addColorStop(0, '#fff7ee');
    bg.addColorStop(1, '#f3dfd0');
  } else {
    bg.addColorStop(0, '#fce8ee');
    bg.addColorStop(1, '#edc6d3');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle recessed papercraft panel border
  ctx.strokeStyle = isSpecialDay24
    ? 'rgba(138, 86, 20, 0.55)'
    : 'rgba(176, 128, 72, 0.55)';
  ctx.lineWidth = 10;
  roundRectPath(ctx, 20, 20, w - 40, h - 40, 22);
  ctx.stroke();

  ctx.strokeStyle = isSpecialDay24
    ? 'rgba(255, 252, 232, 0.8)'
    : 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 3;
  roundRectPath(ctx, 32, 32, w - 64, h - 64, 15);
  ctx.stroke();

  // Tiny decorative stars or holly dots
  ctx.fillStyle = isSpecialDay24 ? '#9e5d10' : '#c6934b';
  const corners: [number, number][] = [
    [48, 48],
    [w - 48, 48],
    [48, h - 48],
    [w - 48, h - 48],
  ];
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Day 24 little star ornament above number
  if (isSpecialDay24) {
    drawStar(ctx, w / 2, 74, 5, 18, 8, '#a66210');
  }

  // Crisp serif numeral centered
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = day >= 10 ? 114 : 128;
  ctx.font = `700 ${fontSize}px "Playfair Display", Georgia, serif`;
  const textY = isSpecialDay24 ? h / 2 + 18 : h / 2 + 6;

  // Soft letterpress highlight/shadow
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fillText(String(day), w / 2, textY + 3);

  ctx.fillStyle = isSpecialDay24 ? '#4a2604' : '#4a2820';
  ctx.fillText(String(day), w / 2, textY);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Warm glowing window interior illustration (golden glow + tiny festive silhouette).
 */
export function createWindowInteriorTexture(day: number): THREE.CanvasTexture {
  const w = 256;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(w / 2, h * 0.54, 10, w / 2, h * 0.5, 185);
  grad.addColorStop(0, '#fffdf0');
  grad.addColorStop(0.32, '#ffe194');
  grad.addColorStop(0.7, '#f8a859');
  grad.addColorStop(1, '#b85c3a');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Delicate cozy silhouette motif depending on day
  ctx.fillStyle = 'rgba(130, 58, 30, 0.34)';
  const motif = day % 4;
  if (motif === 0) {
    // Mini star
    drawStar(ctx, w / 2, h * 0.45, 5, 42, 18, 'rgba(255, 255, 232, 0.92)');
    drawStar(ctx, w / 2 - 42, h * 0.28, 4, 14, 5, 'rgba(255, 255, 232, 0.72)');
    drawStar(ctx, w / 2 + 46, h * 0.66, 4, 16, 6, 'rgba(255, 255, 232, 0.78)');
  } else if (motif === 1) {
    // Mini candle glow
    ctx.fillStyle = 'rgba(255, 245, 215, 0.9)';
    roundRectPath(ctx, w / 2 - 20, h * 0.54, 40, 82, 8);
    ctx.fill();
    ctx.fillStyle = '#fff9d1';
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.45, 13, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (motif === 2) {
    // Little Christmas tree silhouette
    ctx.fillStyle = 'rgba(140, 68, 42, 0.45)';
    ctx.beginPath();
    ctx.moveTo(w / 2, h * 0.24);
    ctx.lineTo(w / 2 + 56, h * 0.72);
    ctx.lineTo(w / 2 - 56, h * 0.72);
    ctx.closePath();
    ctx.fill();
    drawStar(ctx, w / 2, h * 0.22, 5, 18, 8, 'rgba(255, 252, 224, 0.95)');
  } else {
    // Cute round wreath/heart glow
    ctx.strokeStyle = 'rgba(145, 68, 44, 0.42)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.48, 46, 0, Math.PI * 2);
    ctx.stroke();
    drawStar(ctx, w / 2, h * 0.48, 4, 22, 8, 'rgba(255, 255, 235, 0.9)');
  }

  // Soft warm sparkle specks
  ctx.fillStyle = 'rgba(255, 255, 240, 0.85)';
  for (let i = 0; i < 9; i++) {
    const px = 40 + ((i * 57 + day * 17) % (w - 80));
    const py = 36 + ((i * 73 + day * 29) % (h - 72));
    ctx.beginPath();
    ctx.arc(px, py, 3 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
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

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number,
  color: string
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
