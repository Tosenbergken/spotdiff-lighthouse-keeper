// Markers: satisfying ring + check pop placed on BOTH panels when a diff is
// found, plus wrong-click flashes and hint pulses.

import { easeOutBack, easeOutCubic } from './utils.js';
import { HINT_REVEAL_MS, WRONG_FLASH_MS, PALETTE, PANEL_W, PANEL_H } from './config.js';

export class Markers {
  constructor() {
    this.marks = [];   // { diff, t0 }
    this.flashes = []; // { x, y, t0 } wrong clicks, panel-normalised + side
    this.hints = [];   // { diff, t0 }
  }

  addFound(diff, now) {
    this.marks.push({ diff, t0: now });
  }

  addWrong(side, nx, ny, now) {
    this.flashes.push({ side, x: nx, y: ny, t0: now });
  }

  addHint(diff, now) {
    this.hints.push({ diff, t0: now });
  }

  drawFound(ctx, px, py, scale, now) {
    for (const m of this.marks) {
      const t = Math.min(1, (now - m.t0) / 420);
      const pop = easeOutBack(t);
      const r = 26 * scale * pop;
      const x = px + m.diff.x * PANEL_W * scale;
      const y = py + m.diff.y * PANEL_H * scale;
      // pulse ring
      ctx.strokeStyle = PALETTE.found;
      ctx.lineWidth = 3.5 * scale;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,212,122,0.35)';
      ctx.lineWidth = 1.5 * scale;
      ctx.beginPath();
      ctx.arc(x, y, r + 6 * scale, 0, Math.PI * 2);
      ctx.stroke();
      // check mark, drawn progressively
      if (t > 0.35) {
        const ct = easeOutCubic(Math.min(1, (t - 0.35) / 0.65));
        ctx.strokeStyle = PALETTE.found;
        ctx.lineWidth = 4 * scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - 10 * scale, y + 1 * scale);
        ctx.lineTo(x - 10 * scale + 9 * scale * ct, y + 8 * scale * ct);
        if (ct > 0.5) {
          const t2 = (ct - 0.5) / 0.5;
          ctx.lineTo(x - 1 * scale + 11 * scale * t2, y + 8 * scale - 15 * scale * t2);
        }
        ctx.stroke();
      }
    }
  }

  drawFlashes(ctx, px, py, scale, now) {
    this.flashes = this.flashes.filter((f) => now - f.t0 < WRONG_FLASH_MS);
    for (const f of this.flashes) {
      const t = (now - f.t0) / WRONG_FLASH_MS;
      const x = px + f.x * PANEL_W * scale;
      const y = py + f.y * PANEL_H * scale;
      ctx.strokeStyle = `rgba(224,96,112,${1 - t})`;
      ctx.lineWidth = 3 * scale;
      const r = (12 + 18 * t) * scale;
      // cross-out
      ctx.beginPath();
      ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r);
      ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r);
      ctx.stroke();
    }
  }

  drawHints(ctx, px, py, scale, now) {
    this.hints = this.hints.filter((h) => now - h.t0 < HINT_REVEAL_MS);
    for (const h of this.hints) {
      const t = (now - h.t0) / HINT_REVEAL_MS;
      const x = px + h.diff.x * PANEL_W * scale;
      const y = py + h.diff.y * PANEL_H * scale;
      const pulse = 1 + 0.18 * Math.sin(now / 110);
      ctx.strokeStyle = `rgba(122,224,160,${0.85 * (1 - t * 0.7)})`;
      ctx.lineWidth = 3 * scale;
      ctx.setLineDash([7 * scale, 6 * scale]);
      ctx.beginPath();
      ctx.arc(x, y, 30 * scale * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  reset() {
    this.marks = [];
    this.flashes = [];
    this.hints = [];
  }
}
