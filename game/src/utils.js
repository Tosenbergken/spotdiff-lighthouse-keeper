// Shared math, randomness and small canvas-drawing helpers.
// Every scene must draw deterministically: both panels call the same code with
// the same seed, so the only visual differences are the explicit overrides.

/** Deterministic PRNG (mulberry32). Returns a function producing [0,1). */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function dist(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.hypot(dx, dy);
}

/** Ease-out-back overshoot, used by marker pop animations. */
export function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/** Filled rounded rectangle path + fill. */
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
  ctx.fill();
}

/** Vertical gradient fill over a rect. */
export function vGradient(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

/** A four-point twinkly star. */
export function drawStar(ctx, x, y, r, color, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Small dot star. */
export function drawDot(ctx, x, y, r, color, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** Simple gabled house with door + window grid. */
export function drawHouse(ctx, x, y, w, h, wall, roof, winColor) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 1);
  ctx.lineTo(x + w / 2, y - h * 0.45);
  ctx.lineTo(x + w + 6, y + 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = winColor;
  ctx.fillRect(x + w * 0.18, y + h * 0.2, w * 0.26, h * 0.3);
  ctx.fillStyle = 'rgba(20,22,34,0.9)';
  ctx.fillRect(x + w * 0.58, y + h * 0.55, w * 0.26, h * 0.45);
}

/** Conifer tree silhouette. */
export function drawTree(ctx, x, baseY, size, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 3; i++) {
    const t = i / 3;
    const w = size * (0.9 - t * 0.55);
    const yTop = baseY - size * (0.35 + t * 0.6);
    ctx.beginPath();
    ctx.moveTo(x - w, baseY - t * size * 0.28);
    ctx.lineTo(x, yTop);
    ctx.lineTo(x + w, baseY - t * size * 0.28);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(x - size * 0.06, baseY - 2, size * 0.12, size * 0.16);
}

/** Flying gull, drawn as two arcs. */
export function drawGull(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, s * 0.16);
  ctx.beginPath();
  ctx.arc(x - s * 0.5, y, s * 0.5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + s * 0.5, y, s * 0.5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
}

/** Fisherman's boat: hull + cabin + mast, centred on (x, waterY). */
export function drawBoat(ctx, x, y, s, hull, sailColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-s, 0);
  ctx.quadraticCurveTo(-s * 0.7, s * 0.55, 0, s * 0.6);
  ctx.quadraticCurveTo(s * 0.7, s * 0.55, s, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = sailColor;
  ctx.fillRect(-s * 0.3, -s * 0.55, s * 0.55, s * 0.5);
  ctx.strokeStyle = sailColor;
  ctx.lineWidth = Math.max(1.5, s * 0.08);
  ctx.beginPath();
  ctx.moveTo(s * 0.05, -s * 0.5);
  ctx.lineTo(s * 0.05, -s * 1.5);
  ctx.stroke();
  ctx.fillStyle = sailColor;
  ctx.beginPath();
  ctx.moveTo(s * 0.12, -s * 1.45);
  ctx.lineTo(s * 0.95, -s * 0.5);
  ctx.lineTo(s * 0.12, -s * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
