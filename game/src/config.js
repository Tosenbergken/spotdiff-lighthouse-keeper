// Global tuning constants for Lighthouse Watch (spot the difference).

export const PANEL_W = 480;
export const PANEL_H = 540;
export const HUD_H = 64;
export const MARGIN = 12;
export const GAP = 20;

export const CANVAS_W = MARGIN * 2 + PANEL_W * 2 + GAP; // 1004
export const CANVAS_H = HUD_H + MARGIN + PANEL_H + MARGIN; // 628

export const PANEL_A_X = MARGIN;
export const PANEL_B_X = MARGIN + PANEL_W + GAP;
export const PANEL_Y = HUD_H + MARGIN;

export const PALETTE = {
  bg: '#0b0e18',
  panelFrame: '#1b2138',
  hud: '#131828',
  text: '#e8ecf8',
  dim: '#8b93b0',
  accent: '#ffd47a',
  good: '#7ae0a0',
  bad: '#e06070',
  found: '#ffd47a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// Seconds of countdown per level (level index order).
export const LEVEL_TIMES = [150, 140, 130, 120, 110];
export const HINTS_PER_LEVEL = 3;
export const HINT_REVEAL_MS = 2600;
export const WRONG_FLASH_MS = 600;
export const CURSOR_STEP = 16;
export const SCORE_PER_DIFF = 100;
export const SCORE_TIME_BONUS_PER_SEC = 2;
export const SCORE_HINT_COST = 40;
