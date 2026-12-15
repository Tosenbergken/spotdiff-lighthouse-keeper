// Procedural scene art for Lighthouse Watch. Every scene is drawn by the same
// deterministic function twice: panel A with no overrides, panel B with the
// level's difference overrides applied. That makes each difference a real,
// verifiable pair-image difference — nothing else varies between the panels.
//
// Override kinds (produced by differences.js from levels.js):
//   color  {value}  -> replaces a fill colour
//   hide            -> element absent on panel B
//   add             -> element absent on panel A
//   move  {dx,dy}   -> element shifted
//   rotate{value}   -> element rotated by extra radians
//   scale {value}   -> element multiplied in size

import { makeRng, vGradient, drawStar, drawDot, drawGull, drawBoat, drawHouse, drawTree, roundRect } from './utils.js';

const STAR_COLORS = ['#ffffff', '#cfd8ff', '#ffe9b8', '#a9c4ff'];

function stars(ctx, W, horizonY, seed, count) {
  const rng = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const x = rng() * W;
    const y = rng() * (horizonY - 20);
    const c = STAR_COLORS[Math.floor(rng() * STAR_COLORS.length)];
    if (rng() < 0.22) drawStar(ctx, x, y, 1.6 + rng() * 2.2, c, 0.5 + rng() * 0.5);
    else drawDot(ctx, x, y, 0.6 + rng() * 1.2, c, 0.35 + rng() * 0.6);
  }
}

function sea(ctx, W, horizonY, base) {
  vGradient(ctx, 0, horizonY, W, 540 - horizonY, base, '#08101f');
  ctx.strokeStyle = 'rgba(140,170,220,0.16)';
  ctx.lineWidth = 1.5;
  const rng = makeRng(77);
  for (let i = 0; i < 16; i++) {
    const y = horizonY + 12 + i * ((540 - horizonY) / 17) + rng() * 6;
    const x = rng() * (W - 120);
    const len = 30 + rng() * 90;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 3, x + len, y);
    ctx.stroke();
  }
}

function moon(ctx, x, y, r, color, haloScale = 1) {
  ctx.fillStyle = 'rgba(242,231,196,0.10)';
  ctx.beginPath();
  ctx.arc(x, y, r * 1.9 * haloScale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,165,120,0.45)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

function lighthouseBody(ctx, cx, baseY, height, stripe) {
  const topY = baseY - height;
  const wBase = 72;
  const wTop = 36;
  // tower tapering
  for (let i = 0; i < 6; i++) {
    const t0 = i / 6;
    const t1 = (i + 1) / 6;
    const y0 = topY + height * t0;
    const y1 = topY + height * t1;
    const w0 = wTop + (wBase - wTop) * t0;
    const w1 = wTop + (wBase - wTop) * t1;
    ctx.fillStyle = i % 2 === 0 ? '#e8e4da' : stripe;
    ctx.beginPath();
    ctx.moveTo(cx - w0 / 2, y0);
    ctx.lineTo(cx + w0 / 2, y0);
    ctx.lineTo(cx + w1 / 2, y1);
    ctx.lineTo(cx - w1 / 2, y1);
    ctx.closePath();
    ctx.fill();
  }
  // gallery + lamp room
  ctx.fillStyle = '#39415e';
  ctx.fillRect(cx - 26, topY - 8, 52, 8);
  ctx.fillStyle = '#232a44';
  ctx.fillRect(cx - 18, topY - 30, 36, 22);
}

function lighthouseLamp(ctx, cx, topY, glow, beamAngle) {
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, topY - 19, 9, 0, Math.PI * 2);
  ctx.fill();
  // rotating beam cone
  ctx.save();
  ctx.translate(cx, topY - 19);
  ctx.rotate(beamAngle);
  const g = ctx.createLinearGradient(0, 0, 300, 0);
  g.addColorStop(0, 'rgba(255,233,168,0.5)');
  g.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.lineTo(300, -46);
  ctx.lineTo(300, 46);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function windowLight(ctx, x, y, w, h, color) {
  ctx.fillStyle = 'rgba(15,18,30,0.85)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.strokeStyle = 'rgba(15,18,30,0.9)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
}

// ---------------------------------------------------------------- scene 1

function drawLighthouseScene(ctx, W, H, ov, time) {
  const horizon = 390;
  vGradient(ctx, 0, 0, W, horizon, '#0a0f24', '#243356');
  stars(ctx, W, horizon, 101, 44);
  moon(ctx, 395, 85, 40, ov.color('moon', '#f2e7c4'), ov.scale('moonhalo', 1));

  // village headland
  ctx.fillStyle = '#1a2438';
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(0, 350);
  ctx.quadraticCurveTo(120, 330, 240, 360);
  ctx.quadraticCurveTo(360, 385, W, horizon + 6);
  ctx.lineTo(W, horizon);
  ctx.closePath();
  ctx.fill();

  // lighthouse
  const topY = 150;
  lighthouseBody(ctx, 130, 408, 258, ov.color('stripe', '#d9534f'));
  lighthouseLamp(ctx, 130, topY, ov.color('lamp', '#ffe9a8'), ov.angle('beam', -0.55));
  // flag on gallery rail
  const fa = ov.angle('flag', 0);
  ctx.save();
  ctx.translate(158, topY - 4);
  ctx.rotate(fa);
  ctx.strokeStyle = '#8b93b0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -24);
  ctx.stroke();
  ctx.fillStyle = '#e8b74a';
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(22, -18);
  ctx.lineTo(0, -12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // houses
  if (ov.on('houseC')) {
    const h = ov.offset('houseC');
    ctx.fillStyle = '#26304c';
    roundRect(ctx, 300 + h.dx, 300 + h.dy, 70, 62, 4);
  }
  drawHouse(ctx, 226, 340, 70, 62, '#2b3450', '#39415e', ov.color('win1', '#ffd47a'));
  if (ov.on('win2')) windowLight(ctx, 318, 358, 22, 20, ov.color('win2c', '#ffb35c'));
  if (ov.on('chimney')) ctx.fillStyle = '#39415e';
  if (ov.on('chimney')) ctx.fillRect(258, 306, 12, 26);
  if (ov.on('smoke')) {
    ctx.fillStyle = 'rgba(200,205,220,0.35)';
    const drift = Math.sin(time * 0.8) * 4;
    ctx.beginPath();
    ctx.arc(264 + drift, 294, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(270 - drift, 280, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // sea
  sea(ctx, W, horizon, '#122142');

  // boat
  const b = ov.offset('boat');
  drawBoat(ctx, 352 + b.dx, 452 + b.dy, 26, '#3a2c22', '#c9d4ea');
  // buoy
  ctx.fillStyle = ov.color('buoy', '#e06070');
  ctx.beginPath();
  ctx.arc(210, 500, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(204, 494, 12, 6);
  // gull
  if (ov.on('gull')) drawGull(ctx, 305, 150, 16, '#c9d4ea');
  // rocks + cat
  const rs = ov.scale('rock', 1);
  ctx.fillStyle = '#2a3350';
  ctx.beginPath();
  ctx.moveTo(20, 534);
  ctx.lineTo(40, 500 * rs + 534 * (1 - rs));
  ctx.lineTo(66, 508);
  ctx.lineTo(84, 534);
  ctx.closePath();
  ctx.fill();
  if (ov.on('cat')) {
    ctx.fillStyle = '#11131f';
    ctx.beginPath();
    ctx.arc(52, 494, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(48, 497, 8, 9);
    ctx.beginPath();
    ctx.moveTo(48, 497);
    ctx.lineTo(43, 506);
    ctx.lineTo(50, 503);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(56, 497);
    ctx.lineTo(61, 506);
    ctx.lineTo(54, 503);
    ctx.closePath();
    ctx.fill();
  }
}

// ---------------------------------------------------------------- scene 2

function drawObservatoryScene(ctx, W, H, ov, time) {
  const horizon = 430;
  vGradient(ctx, 0, 0, W, horizon, '#0b1026', '#1e2c52');
  stars(ctx, W, horizon, 202, 54);
  moon(ctx, 80, 90, 34, ov.color('moon', '#f2e7c4'));
  // satellite
  const s = ov.offset('sat');
  drawDot(ctx, 330 + s.dx, 96 + s.dy, 3, '#ffe9b8', 0.9);
  ctx.fillRect(324 + s.dx, 95 + s.dy, 4, 2);
  ctx.fillRect(334 + s.dx, 95 + s.dy, 4, 2);
  // shooting star
  if (ov.on('meteor')) {
    ctx.strokeStyle = 'rgba(255,240,200,0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(300, 60);
    ctx.lineTo(352, 84);
    ctx.stroke();
    drawDot(ctx, 300, 60, 3, '#fff6dd');
  }

  // ground
  ctx.fillStyle = '#182238';
  ctx.beginPath();
  ctx.moveTo(0, horizon + 10);
  ctx.quadraticCurveTo(200, 408, 380, 428);
  ctx.quadraticCurveTo(440, 436, W, horizon + 4);
  ctx.lineTo(W, 540);
  ctx.lineTo(0, 540);
  ctx.closePath();
  ctx.fill();

  // observatory building: cylindrical base + dome
  const cx = 220;
  ctx.fillStyle = '#2c3654';
  ctx.fillRect(cx - 95, 340, 190, 100);
  ctx.fillStyle = ov.color('dome', '#c9d4ea');
  ctx.beginPath();
  ctx.arc(cx, 340, 96, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,26,44,0.5)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(cx + i * 30, 340, 8, 96, 0, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }
  // slit + telescope
  const slitA = ov.angle('slit', -0.28);
  ctx.save();
  ctx.translate(cx, 340);
  ctx.fillStyle = '#141a2e';
  ctx.beginPath();
  ctx.moveTo(Math.cos(slitA - 0.09) * 100, Math.sin(slitA - 0.09) * 100);
  ctx.lineTo(Math.cos(slitA + 0.09) * 100, Math.sin(slitA + 0.09) * 100);
  ctx.lineTo(Math.cos(slitA + 0.05) * 70, Math.sin(slitA + 0.05) * 70);
  ctx.lineTo(Math.cos(slitA - 0.05) * 70, Math.sin(slitA - 0.05) * 70);
  ctx.closePath();
  ctx.fill();
  // telescope tube
  ctx.rotate(ov.angle('scope', -0.55) + slitA);
  ctx.fillStyle = '#39415e';
  roundRect(ctx, -10, -92, 20, 96, 6);
  ctx.fillStyle = '#ffd47a';
  ctx.beginPath();
  ctx.arc(0, -92, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // windows on base
  if (ov.on('win1')) windowLight(ctx, cx - 60, 372, 26, 22, ov.color('win1c', '#ffb35c'));
  windowLight(ctx, cx + 34, 372, 26, 22, ov.color('win2', '#ffd47a'));
  // door
  ctx.fillStyle = '#1a2138';
  roundRect(ctx, cx - 14, 400, 28, 40, 3);

  // radio mast
  if (ov.on('mast')) {
    ctx.strokeStyle = '#4a5478';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(420, 470);
    ctx.lineTo(420, 330);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(413, 350 + i * 34);
      ctx.lineTo(427, 350 + i * 34);
      ctx.stroke();
    }
    drawDot(ctx, 420, 330, 4, '#e06070');
  }
  // dish antenna
  const ds = ov.scale('dish', 1);
  ctx.save();
  ctx.translate(52, 452);
  ctx.scale(ds, ds);
  ctx.strokeStyle = '#4a5478';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -44);
  ctx.stroke();
  ctx.fillStyle = '#c9d4ea';
  ctx.beginPath();
  ctx.ellipse(0, -56, 26, 15, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // tripod scope on the ground
  const t = ov.offset('tripod');
  ctx.save();
  ctx.translate(400 + t.dx, 500 + t.dy);
  ctx.strokeStyle = '#39415e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-10, 0); ctx.lineTo(0, -26);
  ctx.moveTo(10, 0); ctx.lineTo(0, -26);
  ctx.moveTo(0, 0); ctx.lineTo(0, -26);
  ctx.stroke();
  ctx.fillStyle = ov.color('tripodScope', '#8b93b0');
  roundRect(ctx, -8, -36, 16, 10, 3);
  ctx.restore();

  // rocks
  const rs = ov.scale('rock', 1);
  ctx.fillStyle = '#1f2a44';
  ctx.beginPath();
  ctx.moveTo(150, 534);
  ctx.lineTo(168, 512 * rs + 534 * (1 - rs));
  ctx.lineTo(190, 520);
  ctx.lineTo(204, 534);
  ctx.closePath();
  ctx.fill();
  // pines on the far shore
  drawTree(ctx, 330, 432, 30, '#131c30');
  drawTree(ctx, 356, 430, 24, '#131c30');
}

// ---------------------------------------------------------------- scene 3

function drawHarborScene(ctx, W, H, ov, time) {
  const horizon = 360;
  vGradient(ctx, 0, 0, W, horizon, '#0a1022', '#20304e');
  stars(ctx, W, horizon, 303, 36);
  const ms = ov.scale('moon', 1);
  moon(ctx, 96, 84, 34 * ms, '#f2e7c4');
  // clouds
  const c = ov.offset('cloud');
  ctx.fillStyle = 'rgba(150,165,200,0.18)';
  ctx.beginPath();
  ctx.ellipse(300 + c.dx, 110 + c.dy, 70, 18, 0, 0, Math.PI * 2);
  ctx.ellipse(350 + c.dx, 120 + c.dy, 46, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  sea(ctx, W, horizon, '#122042');
  // distant lighthouse blink
  ctx.fillStyle = '#1a2438';
  ctx.beginPath();
  ctx.moveTo(440, horizon + 2);
  ctx.lineTo(452, 300);
  ctx.lineTo(464, horizon + 2);
  ctx.closePath();
  ctx.fill();
  drawDot(ctx, 452, 300, 5, ov.on('lhlight') ? '#ffe9a8' : 'rgba(255,233,168,0.12)');

  // pier deck
  ctx.fillStyle = '#4a3a2c';
  ctx.fillRect(0, 402, 300, 16);
  ctx.fillStyle = '#3a2e22';
  for (let i = 0; i < 8; i++) ctx.fillRect(8 + i * 36, 402, 4, 16);
  // pilings
  ctx.fillStyle = '#2e241a';
  for (const px of [30, 110, 190, 262]) ctx.fillRect(px, 418, 10, 62);
  // lanterns on posts
  ctx.fillStyle = '#2e241a';
  ctx.fillRect(28, 356, 4, 46);
  ctx.fillRect(188, 356, 4, 46);
  drawDot(ctx, 30, 352, 9, ov.color('lantern1', '#ffd47a'));
  drawDot(ctx, 190, 352, 9, ov.color('lantern2', '#ffd47a'));

  // crates
  const crate = ov.color('cratecolor', '#8a6a3e');
  ctx.fillStyle = crate;
  ctx.fillRect(40, 360, 46, 42);
  ctx.fillRect(90, 376, 40, 26);
  if (ov.on('crate')) { ctx.fillStyle = crate; ctx.fillRect(140, 382, 34, 20); }
  // fish on crate
  if (ov.on('fish')) {
    ctx.fillStyle = '#9fb4d8';
    ctx.beginPath();
    ctx.ellipse(62, 352, 14, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(75, 350);
    ctx.lineTo(84, 344);
    ctx.lineTo(84, 356);
    ctx.closePath();
    ctx.fill();
  }
  // barrel
  const bs = ov.scale('barrel', 1);
  ctx.fillStyle = '#6a4c30';
  roundRect(ctx, 230 - 16 * bs, 402 - 34 * bs, 32 * bs, 34 * bs, 6 * bs);
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 2;
  ctx.strokeRect(230 - 16 * bs, 402 - 34 * bs + 8 * bs, 32 * bs, 4);
  ctx.strokeRect(230 - 16 * bs, 402 - 34 * bs + 22 * bs, 32 * bs, 4);
  // rope coil
  const r = ov.offset('rope');
  ctx.strokeStyle = '#b09a72';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(150 + r.dx, 470 + r.dy, 20, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(150 + r.dx, 470 + r.dy, 12, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  // gull perched
  if (ov.on('gull')) {
    ctx.fillStyle = '#c9d4ea';
    ctx.beginPath();
    ctx.ellipse(190, 344, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    drawDot(ctx, 194, 341, 2.5, '#c9d4ea');
    ctx.fillStyle = '#e08a3a';
    ctx.fillRect(200, 343, 5, 2);
  }

  // moored fishing boat
  const b = ov.offset('boat');
  drawBoat(ctx, 370 + b.dx, 470 + b.dy, 34, '#5a3c28', '#d8c9a8');
  // rowboat
  ctx.save();
  ctx.translate(96, 520);
  ctx.rotate(ov.angle('rowboat', 0));
  ctx.fillStyle = '#6a4c30';
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.quadraticCurveTo(0, 12, 30, 0);
  ctx.lineTo(24, -8);
  ctx.lineTo(-24, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b09a72';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(6, -4);
  ctx.lineTo(26, -16);
  ctx.stroke();
  ctx.restore();
  // buoy
  drawDot(ctx, 300, 505, 9, ov.color('buoy', '#e06070'));
}

// ---------------------------------------------------------------- scene 4

function drawStormCliffScene(ctx, W, H, ov, time) {
  const horizon = 380;
  vGradient(ctx, 0, 0, W, horizon, '#1a2030', '#2e3a52');
  // storm clouds
  const rng = makeRng(404);
  ctx.fillStyle = 'rgba(90,100,130,0.5)';
  for (let i = 0; i < 6; i++) {
    const x = rng() * W;
    const y = 30 + rng() * 110;
    ctx.beginPath();
    ctx.ellipse(x, y, 60 + rng() * 50, 16 + rng() * 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // lightning
  if (ov.on('bolt')) {
    ctx.strokeStyle = '#fff2c0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(330, 40);
    ctx.lineTo(312, 92);
    ctx.lineTo(336, 100);
    ctx.lineTo(316, 158);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,242,192,0.16)';
    ctx.beginPath();
    ctx.arc(322, 100, 90, 0, Math.PI * 2);
    ctx.fill();
  }
  // rain (deterministic slant)
  ctx.strokeStyle = 'rgba(160,180,220,0.28)';
  ctx.lineWidth = 1.2;
  const rr = makeRng(505);
  for (let i = 0; i < 60; i++) {
    const x = rr() * W;
    const y = (rr() * 460 + time * 620) % 470;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }

  // cliffs framing a cove
  ctx.fillStyle = '#232c44';
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.lineTo(0, 240);
  ctx.lineTo(90, 300);
  ctx.lineTo(130, 420);
  ctx.lineTo(100, 540);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d2638';
  ctx.beginPath();
  ctx.moveTo(W, 540);
  ctx.lineTo(W, 210);
  ctx.lineTo(400, 290);
  ctx.lineTo(360, 430);
  ctx.lineTo(400, 540);
  ctx.closePath();
  ctx.fill();

  // keeper's hut on right cliff
  drawHouse(ctx, 396, 250, 64, 50, ov.color('hutwall', '#2c3654'), '#39415e', ov.color('win', '#ffd47a'));
  if (ov.on('smoke')) {
    ctx.fillStyle = 'rgba(200,205,220,0.4)';
    ctx.beginPath();
    ctx.arc(436, 214, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(441, 202, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // life ring
  ctx.strokeStyle = ov.color('ring', '#e06070');
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(472, 288, 12, 0, Math.PI * 2);
  ctx.stroke();
  // signpost
  ctx.save();
  ctx.translate(70, 320);
  ctx.rotate(ov.angle('sign', 0));
  ctx.strokeStyle = '#4a3a2c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -34);
  ctx.stroke();
  ctx.fillStyle = '#6a5a3e';
  roundRect(ctx, -18, -34, 36, 12, 3);
  ctx.restore();

  // lighthouse on left cliff
  const topY = 268;
  lighthouseBody(ctx, 52, 420, 152, '#d9534f');
  lighthouseLamp(ctx, 52, topY, '#ffe9a8', ov.angle('beam', -0.2));
  drawGull(ctx, 120 + ov.offset('gull').dx, 250 + ov.offset('gull').dy, 14, '#8b93b0');

  // sea + crashing waves
  sea(ctx, W, horizon, '#16264a');
  ctx.fillStyle = 'rgba(190,210,240,0.5)';
  if (ov.on('wave1')) {
    ctx.beginPath();
    ctx.ellipse(230, 448, 56, 14, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(220,235,255,0.65)';
    ctx.beginPath();
    ctx.arc(206, 440, 6, 0, Math.PI * 2);
    ctx.arc(224, 436, 8, 0, Math.PI * 2);
    ctx.arc(246, 440, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const wv = ov.offset('wave2');
  ctx.fillStyle = 'rgba(190,210,240,0.4)';
  ctx.beginPath();
  ctx.ellipse(340 + wv.dx, 492 + wv.dy, 44, 11, 0.08, 0, Math.PI * 2);
  ctx.fill();
  // wreck buoy
  drawDot(ctx, 180, 510, 8, ov.color('buoy', '#e08a3a'));
  // bent pine on the right cliff
  ctx.save();
  ctx.translate(430, 300);
  ctx.rotate(ov.angle('tree', 0.32));
  drawTree(ctx, 0, 0, 34, '#1a2336');
  ctx.restore();
}

// ---------------------------------------------------------------- scene 5

function drawAuroraScene(ctx, W, H, ov, time) {
  const horizon = 400;
  vGradient(ctx, 0, 0, W, horizon, '#07101e', '#10263c');
  stars(ctx, W, horizon, 606, 64);
  // aurora curtains
  for (let k = 0; k < 3; k++) {
    const off = ov.offset('aurora' + (k + 1));
    const hue = ov.color('aurora' + (k + 1) + 'c', ['#3ad6a0', '#5aa8e8', '#8a6ae0'][k]);
    const g = ctx.createLinearGradient(0, 60 + k * 40, 0, 240 + k * 40);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.6, hue.replace(')', '') === hue ? hexA(hue, 0.22) : hue);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0 + off.dx, 240 + k * 40 + off.dy);
    for (let x = 0; x <= W; x += 24) {
      const y = 120 + k * 34 + Math.sin(x * 0.02 + k * 2 + time * 0.15) * 22 + off.dy;
      ctx.lineTo(x + off.dx, y);
    }
    for (let x = W; x >= 0; x -= 24) {
      const y = 230 + k * 34 + Math.sin(x * 0.02 + k * 2 + time * 0.15) * 22 + off.dy;
      ctx.lineTo(x + off.dx, y);
    }
    ctx.closePath();
    ctx.fill();
  }
  // constellation lines
  if (ov.on('constellation')) {
    ctx.strokeStyle = 'rgba(255,240,200,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(360, 96); ctx.lineTo(392, 128); ctx.lineTo(430, 116); ctx.lineTo(448, 152);
    ctx.stroke();
    for (const [sx, sy] of [[360, 96], [392, 128], [430, 116], [448, 152]]) drawDot(ctx, sx, sy, 2.4, '#fff6dd');
  }
  moon(ctx, 340, 76, 30, '#f2e7c4', ov.scale('halo', 1));

  // snowy hills
  ctx.fillStyle = '#22304a';
  ctx.beginPath();
  ctx.moveTo(0, horizon + 8);
  ctx.quadraticCurveTo(140, 372, 300, 396);
  ctx.quadraticCurveTo(400, 410, W, horizon + 2);
  ctx.lineTo(W, 540); ctx.lineTo(0, 540);
  ctx.closePath();
  ctx.fill();
  // snow surface
  ctx.fillStyle = 'rgba(220,232,250,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, horizon + 30);
  ctx.quadraticCurveTo(160, horizon + 16, 320, horizon + 42);
  ctx.quadraticCurveTo(420, horizon + 58, W, horizon + 36);
  ctx.lineTo(W, 540); ctx.lineTo(0, 540);
  ctx.closePath();
  ctx.fill();

  // village cabins
  drawHouse(ctx, 60, 452, 66, 54, '#3a4664', '#2c3654', ov.color('win1', '#ffd47a'));
  if (ov.on('win2')) windowLight(ctx, 150, 470, 20, 18, ov.color('win2c', '#ffb35c'));
  ctx.fillStyle = '#3a4664';
  ctx.fillRect(184, 470, 58, 46);
  ctx.fillStyle = '#2c3654';
  ctx.beginPath();
  ctx.moveTo(178, 471);
  ctx.lineTo(213, 448);
  ctx.lineTo(248, 471);
  ctx.closePath();
  ctx.fill();
  if (ov.on('smoke')) {
    ctx.fillStyle = 'rgba(220,228,244,0.45)';
    ctx.beginPath();
    ctx.arc(96, 424, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(101, 412, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // pines
  const ps = ov.scale('pine', 1);
  drawTree(ctx, 300, 502, 44 * ps, '#16223a');
  drawTree(ctx, 336, 508, 32, '#16223a');
  if (ov.on('icicle')) {
    ctx.fillStyle = 'rgba(200,225,250,0.8)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(60 + i * 14, 470);
      ctx.lineTo(63 + i * 14, 470);
      ctx.lineTo(61.5 + i * 14, 482 + (i % 2) * 5);
      ctx.closePath();
      ctx.fill();
    }
  }
  // sled
  const s = ov.offset('sled');
  ctx.strokeStyle = '#8a6a3e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(400 + s.dx, 522 + s.dy);
  ctx.lineTo(438 + s.dx, 522 + s.dy);
  ctx.lineTo(442 + s.dx, 516 + s.dy);
  ctx.stroke();
  ctx.fillStyle = '#6a4c30';
  roundRect(ctx, 404 + s.dx, 512 + s.dy, 30, 9, 3);
  // fox
  if (ov.on('fox')) {
    ctx.fillStyle = '#d8783a';
    ctx.beginPath();
    ctx.ellipse(256, 514, 15, 6, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(272, 510, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(269, 506); ctx.lineTo(271, 500); ctx.lineTo(274, 506);
    ctx.moveTo(274, 506); ctx.lineTo(277, 501); ctx.lineTo(278, 507);
    ctx.fill();
    ctx.strokeStyle = '#d8783a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(241, 513);
    ctx.quadraticCurveTo(232, 508, 228, 514);
    ctx.stroke();
  }
  // frozen lake reflection
  if (ov.on('reflection')) {
    ctx.fillStyle = 'rgba(120,160,220,0.18)';
    ctx.beginPath();
    ctx.ellipse(210, 528, 90, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** '#rrggbb' -> rgba(...) with alpha. */
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export const SCENES = {
  lighthouse: { name: '灯塔守望', draw: drawLighthouseScene },
  observatory: { name: '星空观测站', draw: drawObservatoryScene },
  harbor: { name: '渔港码头', draw: drawHarborScene },
  stormcliff: { name: '风暴之崖', draw: drawStormCliffScene },
  aurora: { name: '极光之夜', draw: drawAuroraScene },
};
