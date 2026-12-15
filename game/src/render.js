// Renderer: composes the whole frame — background, the two scene panels
// (A pristine, B overridden), markers/hints/flashes, panel chrome, keyboard
// cursor and full-screen overlays (menu, level clear, game end).

import {
  CANVAS_W, CANVAS_H, PANEL_W, PANEL_H, PANEL_A_X, PANEL_B_X, PANEL_Y,
  PALETTE, FONT, HUD_H,
} from './config.js';
import { SCENES } from './scenes.js';
import { roundRect } from './utils.js';
import { drawHud } from './hud.js';

const SCALE = 1; // panels drawn at native logical size

export function renderFrame(ctx, game, now) {
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawHud(ctx, game);

  if (!game.level) {
    drawMenuWorld(ctx, now);
    return;
  }

  const scene = SCENES[game.level.scene];
  const t = now / 1000;

  // Panel A: pristine scene (empty overrides). Panel B: the overridden scene.
  drawPanel(ctx, PANEL_A_X, '原图', () => scene.draw(ctx, PANEL_W, PANEL_H, game.noOverrides, t));
  drawPanel(ctx, PANEL_B_X, '找不同', () => scene.draw(ctx, PANEL_W, PANEL_H, game.overrides, t));

  // Found markers go on both panels at the same spot.
  game.markers.drawFound(ctx, PANEL_A_X, PANEL_Y, SCALE, now);
  game.markers.drawFound(ctx, PANEL_B_X, PANEL_Y, SCALE, now);
  game.markers.drawHints(ctx, PANEL_A_X, PANEL_Y, SCALE, now);
  game.markers.drawHints(ctx, PANEL_B_X, PANEL_Y, SCALE, now);
  game.markers.drawFlashes(ctx, PANEL_A_X, PANEL_Y, SCALE, now);
  game.markers.drawFlashes(ctx, PANEL_B_X, PANEL_Y, SCALE, now);

  drawCursor(ctx, game, now);
  drawOverlays(ctx, game, now);
}

function drawPanel(ctx, x, label, drawScene) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, PANEL_Y, PANEL_W, PANEL_H);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  drawScene();
  ctx.restore();
  // frame + label tag
  ctx.strokeStyle = PALETTE.panelFrame;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, PANEL_Y, PANEL_W, PANEL_H);
  ctx.fillStyle = 'rgba(19,24,40,0.85)';
  roundRect(ctx, x + 8, PANEL_Y + 8, 64, 24, 6);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `500 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 40, PANEL_Y + 20);
}

function drawCursor(ctx, game, now) {
  if (game.state !== 'playing' || !game.cursor.visible) return;
  const x = (game.cursor.side === 0 ? PANEL_A_X : PANEL_B_X) + game.cursor.x * PANEL_W;
  const y = PANEL_Y + game.cursor.y * PANEL_H;
  const p = 0.85 + 0.15 * Math.sin(now / 150);
  ctx.strokeStyle = `rgba(122,224,160,${0.9 * p})`;
  ctx.lineWidth = 2;
  const r = 16 * p;
  ctx.beginPath();
  ctx.moveTo(x - r, y); ctx.lineTo(x - r * 0.4, y);
  ctx.moveTo(x + r, y); ctx.lineTo(x + r * 0.4, y);
  ctx.moveTo(x, y - r); ctx.lineTo(x, y - r * 0.4);
  ctx.moveTo(x, y + r); ctx.lineTo(x, y + r * 0.4);
  ctx.stroke();
}

function drawMenuWorld(ctx, now) {
  // A dim lighthouse silhouette behind the menu text.
  const t = now / 1000;
  const g = ctx.createLinearGradient(0, HUD_H, 0, CANVAS_H);
  g.addColorStop(0, '#0a0f24');
  g.addColorStop(1, '#16233c');
  ctx.fillStyle = g;
  ctx.fillRect(0, HUD_H, CANVAS_W, CANVAS_H - HUD_H);
  ctx.save();
  ctx.translate(CANVAS_W / 2 - 320, 150);
  ctx.fillStyle = '#1c2742';
  ctx.beginPath();
  ctx.moveTo(0, 360); ctx.lineTo(26, 60); ctx.lineTo(58, 60); ctx.lineTo(84, 360);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = 'rgba(217,83,79,0.75)';
    ctx.fillRect(30 - i * 6, 110 + i * 84, 54 + i * 12, 42);
  }
  const sway = Math.sin(t * 0.9) * 0.25;
  ctx.translate(42, 60);
  ctx.rotate(sway - 0.4);
  const bg = ctx.createLinearGradient(0, 0, 520, 0);
  bg.addColorStop(0, 'rgba(255,233,168,0.4)');
  bg.addColorStop(1, 'rgba(255,233,168,0)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(520, -80); ctx.lineTo(520, 80);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  overlayPanel(ctx, 300, 120, 404, 310);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `800 44px ${FONT}`;
  ctx.fillText('灯塔守望', CANVAS_W / 2, 188);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `600 20px ${FONT}`;
  ctx.fillText('深夜渔村的找不同之旅', CANVAS_W / 2, 230);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `400 15px ${FONT}`;
  ctx.fillText('两张图有细微不同：鼠标点击，或方向键移动准星 + 空格确认', CANVAS_W / 2, 276);
  ctx.fillText('Tab 切换左右图 · H 提示 · 一共 5 关', CANVAS_W / 2, 300);
  const blink = 0.55 + 0.45 * Math.sin(now / 300);
  ctx.fillStyle = `rgba(122,224,160,${blink})`;
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText('点击画面或按任意键开始', CANVAS_W / 2, 348);
}

function drawOverlays(ctx, game, now) {
  if (game.state === 'levelClear') {
    dim(ctx);
    overlayPanel(ctx, 280, 150, 444, 260);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.good;
    ctx.font = `800 36px ${FONT}`;
    ctx.fillText('关卡完成！', CANVAS_W / 2, 210);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `500 18px ${FONT}`;
    ctx.fillText(`${game.level.name} · 剩余时间 ${Math.max(0, Math.ceil(game.timeLeft))} 秒`, CANVAS_W / 2, 252);
    ctx.fillText(`本关得分 +${game.lastLevelScore} · 总分 ${game.score}`, CANVAS_W / 2, 284);
    const blink = 0.55 + 0.45 * Math.sin(now / 300);
    ctx.fillStyle = `rgba(122,224,160,${blink})`;
    ctx.font = `700 17px ${FONT}`;
    ctx.fillText(game.nextIndex < game.totalLevels ? '按任意键进入下一关' : '按任意键查看结算', CANVAS_W / 2, 340);
  } else if (game.state === 'gameComplete') {
    dim(ctx);
    overlayPanel(ctx, 260, 140, 484, 280);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `800 40px ${FONT}`;
    ctx.fillText('五关全部完成！', CANVAS_W / 2, 210);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `500 19px ${FONT}`;
    ctx.fillText(`灯塔守望者之夜圆满结束 · 总分 ${game.score}`, CANVAS_W / 2, 258);
    ctx.fillText(`用掉提示 ${game.hintsUsed} 次 · 错点 ${game.wrongClicks} 次`, CANVAS_W / 2, 290);
    ctx.fillStyle = `rgba(122,224,160,${0.55 + 0.45 * Math.sin(now / 300)})`;
    ctx.font = `700 17px ${FONT}`;
    ctx.fillText('按任意键再来一轮', CANVAS_W / 2, 350);
  } else if (game.state === 'timeUp') {
    dim(ctx);
    overlayPanel(ctx, 280, 170, 444, 210);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.bad;
    ctx.font = `800 34px ${FONT}`;
    ctx.fillText('时间到了！', CANVAS_W / 2, 230);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `500 18px ${FONT}`;
    ctx.fillText(`还剩 ${game.remaining} 处没找到 · 总分 ${game.score}`, CANVAS_W / 2, 272);
    ctx.fillStyle = `rgba(122,224,160,${0.55 + 0.45 * Math.sin(now / 300)})`;
    ctx.font = `700 17px ${FONT}`;
    ctx.fillText('按任意键重试本关', CANVAS_W / 2, 330);
  } else if (game.state === 'playing') {
    if (game.toast && now - game.toast.t0 < 1400) {
      const a = 1 - (now - game.toast.t0) / 1400;
      ctx.font = `600 17px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const w = ctx.measureText(game.toast.text).width + 30;
      ctx.fillStyle = `rgba(19,24,40,${0.85 * a})`;
      roundRect(ctx, CANVAS_W / 2 - w / 2, CANVAS_H - 46, w, 30, 8);
      ctx.fillStyle = game.toast.color;
      ctx.globalAlpha = a;
      ctx.fillText(game.toast.text, CANVAS_W / 2, CANVAS_H - 31);
      ctx.globalAlpha = 1;
    }
  }
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(5,8,16,0.72)';
  ctx.fillRect(0, HUD_H, CANVAS_W, CANVAS_H - HUD_H);
}

function overlayPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(19,24,40,0.95)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.strokeStyle = PALETTE.panelFrame;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}
