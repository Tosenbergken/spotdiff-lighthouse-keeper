// Input: pointer clicks mapped to canvas coordinates, plus a keyboard
// crosshair (arrow keys move, Tab switches panel, Space/Enter confirms,
// H hints, M mutes). Everything funnels into callbacks owned by main.js.

import { CANVAS_W, CANVAS_H, CURSOR_STEP, PANEL_W, PANEL_H } from './config.js';

export function attachInput(canvas, handlers) {
  const state = {
    scale: 1,
    cursor: { side: 0, x: 0.5, y: 0.5, visible: false },
  };

  function canvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const { x, y } = canvasCoords(e);
    handlers.onClick(x, y);
    e.preventDefault();
  });

  canvas.addEventListener('pointermove', (e) => {
    const { x, y } = canvasCoords(e);
    handlers.onMove(x, y);
    state.cursor.visible = false; // mouse takes over from the keyboard cursor
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Tab'].includes(k)) e.preventDefault();
    if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
      const c = state.cursor;
      c.visible = true;
      const step = CURSOR_STEP;
      if (k === 'ArrowLeft') c.x -= step / PANEL_W;
      if (k === 'ArrowRight') c.x += step / PANEL_W;
      if (k === 'ArrowUp') c.y -= step / PANEL_H;
      if (k === 'ArrowDown') c.y += step / PANEL_H;
      c.x = Math.min(0.99, Math.max(0.01, c.x));
      c.y = Math.min(0.99, Math.max(0.01, c.y));
      handlers.onCursorMove();
      return;
    }
    if (k === 'Tab') {
      state.cursor.side = 1 - state.cursor.side;
      state.cursor.visible = true;
      handlers.onCursorMove();
      return;
    }
    if (k === ' ' || k === 'Enter') {
      if (state.cursor.visible) {
        handlers.onClickAt(state.cursor.side, state.cursor.x, state.cursor.y);
      } else {
        handlers.onConfirm();
      }
      return;
    }
    handlers.onKey(k);
  });

  return state;
}
