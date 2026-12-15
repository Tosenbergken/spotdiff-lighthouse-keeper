// HUD: the top bar with level name, remaining counter, timer, score, hint and
// mute buttons. Also computes their click rects for input handling.

import { CANVAS_W, HUD_H, PALETTE, FONT, HINTS_PER_LEVEL } from './config.js';
import { roundRect } from './utils.js';

export const BUTTONS = {
  hint: { x: CANVAS_W - 190, y: 14, w: 84, h: 36 },
  mute: { x: CANVAS_W - 96, y: 14, w: 84, h: 36 },
};

export function drawHud(ctx, game) {
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(0, 0, CANVAS_W, HUD_H);
  ctx.fillStyle = PALETTE.panelFrame;
  ctx.fillRect(0, HUD_H - 2, CANVAS_W, 2);

  ctx.textBaseline = 'middle';
  // Level name
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 20px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(game.level ? game.level.name : '灯塔守望 · 找不同', 18, 24);
  if (game.level) {
    ctx.fillStyle = PALETTE.dim;
    ctx.font = `400 13px ${FONT}`;
    ctx.fillText(game.level.hint, 18, 47);
  }

  // Remaining counter
  if (game.state === 'playing') {
    const total = game.level.diffs.length;
    const found = total - game.remaining;
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `700 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`剩余 ${game.remaining} 处`, 300, 24);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = `400 13px ${FONT}`;
    ctx.fillText(`已找到 ${found}/${total} · 提示 ${game.hintsLeft}/${HINTS_PER_LEVEL}`, 300, 47);
  }

  // Timer
  if (game.state === 'playing' || game.state === 'levelClear') {
    const s = Math.max(0, Math.ceil(game.timeLeft));
    const mm = Math.floor(s / 60);
    const ss = String(s % 60).padStart(2, '0');
    const low = s <= 10 && game.state === 'playing';
    ctx.fillStyle = low ? PALETTE.bad : PALETTE.text;
    ctx.font = `700 26px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`⏱ ${mm}:${ss}`, 460, 32);
  }

  // Score
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 20px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${game.score} 分`, CANVAS_W - 210, 32);

  drawButton(ctx, BUTTONS.hint, '提示 (H)', game.hintsLeft > 0 && game.state === 'playing');
  drawButton(ctx, BUTTONS.mute, game.muted ? '🔇 已静音' : '🔊 声音', true);
}

function drawButton(ctx, b, label, enabled) {
  ctx.fillStyle = enabled ? '#243052' : '#1a2036';
  roundRect(ctx, b.x, b.y, b.w, b.h, 8);
  ctx.fillStyle = enabled ? PALETTE.text : PALETTE.dim;
  ctx.font = `500 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

export function hitButton(x, y) {
  for (const [name, b] of Object.entries(BUTTONS)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return name;
  }
  return null;
}
