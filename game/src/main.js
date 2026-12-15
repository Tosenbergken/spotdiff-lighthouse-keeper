// Boot and the game loop for Lighthouse Watch. Owns the game state machine
// (menu → playing → levelClear/timeUp → next level → gameComplete) and routes
// input + timer + scoring; drawing lives in render.js/scenes.js/hud.js.

import {
  CANVAS_W, CANVAS_H, PANEL_W, PANEL_H, PANEL_A_X, PANEL_B_X, PANEL_Y,
  HINTS_PER_LEVEL, SCORE_PER_DIFF, SCORE_TIME_BONUS_PER_SEC, SCORE_HINT_COST,
  FONT,
} from './config.js';
import { LEVELS } from './levels.js';
import { buildOverridesFor, findDiff, nextUnfound, remainingCount, emptyOverrides } from './differences.js';
import { Markers } from './marker.js';
import { audio } from './audio.js';
import { attachInput } from './input.js';
import { renderFrame } from './render.js';
import { hitButton } from './hud.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.setAttribute('aria-label', '灯塔守望：找不同游戏，两幅深夜渔村画面并排，点击或用方向键找出所有差异');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const game = {
  state: 'menu',          // menu | playing | levelClear | timeUp | gameComplete
  levelIndex: 0,
  nextIndex: 0,
  totalLevels: LEVELS.length,
  level: null,
  overrides: null,
  noOverrides: emptyOverrides(),
  found: new Set(),
  remaining: 0,
  timeLeft: 0,
  score: 0,
  lastLevelScore: 0,
  hintsLeft: HINTS_PER_LEVEL,
  hintsUsed: 0,
  wrongClicks: 0,
  muted: false,
  markers: new Markers(),
  toast: null,
  cursor: { side: 0, x: 0.5, y: 0.5, visible: false },
};

function startLevel(index) {
  const level = LEVELS[index];
  game.levelIndex = index;
  game.nextIndex = index;
  game.level = level;
  game.overrides = buildOverridesFor(level, index);
  game.found = new Set();
  game.remaining = level.diffs.length;
  game.timeLeft = level.time;
  game.hintsLeft = HINTS_PER_LEVEL;
  game.markers.reset();
  game.state = 'playing';
  game.toast = null;
  announce(`${level.name}，共 ${level.diffs.length} 处不同`);
}

function toast(text, color) {
  game.toast = { text, color, t0: performance.now() };
}

function announce(text) {
  if (status) status.textContent = text;
}

function trySpot(side, nx, ny, now) {
  const level = game.level;
  const d = findDiff(level, nx, ny, game.found);
  if (d) {
    game.found.add(d.id);
    game.remaining = remainingCount(level, game.found);
    game.score += SCORE_PER_DIFF;
    game.markers.addFound(d, now);
    audio.found(game.found.size);
    toast(`✔ ${d.label}`, '#7ae0a0');
    announce(`找到了：${d.label}，剩余 ${game.remaining} 处`);
    if (game.remaining === 0) {
      const bonus = Math.ceil(game.timeLeft) * SCORE_TIME_BONUS_PER_SEC;
      game.lastLevelScore = level.diffs.length * SCORE_PER_DIFF + bonus;
      game.score += bonus;
      game.nextIndex = game.levelIndex + 1;
      game.state = 'levelClear';
      audio.levelClear();
      announce('关卡完成！');
    }
  } else {
    game.wrongClicks++;
    game.score = Math.max(0, game.score - 10);
    const px = side === 0 ? nx : nx; // panel-normalised either way
    game.markers.addWrong(side, px, ny, now);
    audio.wrong();
    toast('✘ 这里没有不同', '#e06070');
  }
}

function useHint(now) {
  if (game.state !== 'playing' || game.hintsLeft <= 0) return;
  const d = nextUnfound(game.level, game.found);
  if (!d) return;
  game.hintsLeft--;
  game.hintsUsed++;
  game.score = Math.max(0, game.score - SCORE_HINT_COST);
  game.markers.addHint(d, now);
  audio.hint();
  toast(`提示：${d.label}`, '#ffd47a');
}

const handlers = {
  onClick(x, y) {
    audio.unlock();
    const now = performance.now();
    if (game.state === 'menu') return startLevel(0);
    if (game.state === 'levelClear') {
      return game.nextIndex < game.totalLevels ? startLevel(game.nextIndex) : finishGame();
    }
    if (game.state === 'gameComplete') return restart();
    if (game.state === 'timeUp') return startLevel(game.levelIndex);
    if (game.state !== 'playing') return;
    const btn = hitButton(x, y);
    if (btn === 'hint') return useHint(now);
    if (btn === 'mute') {
      game.muted = !game.muted;
      audio.setMuted(game.muted);
      return;
    }
    // inside a panel?
    for (const [side, px] of [[0, PANEL_A_X], [1, PANEL_B_X]]) {
      if (x >= px && x < px + PANEL_W && y >= PANEL_Y && y < PANEL_Y + PANEL_H) {
        trySpot(side, (x - px) / PANEL_W, (y - PANEL_Y) / PANEL_H, now);
        return;
      }
    }
  },
  onClickAt(side, nx, ny) {
    audio.unlock();
    const now = performance.now();
    if (game.state === 'playing') trySpot(side, nx, ny, now);
    else handlers.onConfirm();
  },
  onMove() {},
  onCursorMove() {
    audio.blip();
  },
  onConfirm() {
    audio.unlock();
    if (game.state === 'menu') return startLevel(0);
    if (game.state === 'levelClear') {
      return game.nextIndex < game.totalLevels ? startLevel(game.nextIndex) : finishGame();
    }
    if (game.state === 'gameComplete') return restart();
    if (game.state === 'timeUp') return startLevel(game.levelIndex);
  },
  onKey(k) {
    audio.unlock();
    const now = performance.now();
    const lower = k.toLowerCase();
    if (lower === 'h') return useHint(now);
    if (lower === 'm') {
      game.muted = !game.muted;
      audio.setMuted(game.muted);
      return;
    }
    // any other key advances non-playing screens
    if (game.state === 'menu') return startLevel(0);
    if (game.state === 'levelClear') {
      return game.nextIndex < game.totalLevels ? startLevel(game.nextIndex) : finishGame();
    }
    if (game.state === 'gameComplete') return restart();
    if (game.state === 'timeUp') return startLevel(game.levelIndex);
  },
};
attachInput(canvas, handlers);

function finishGame() {
  game.state = 'gameComplete';
  announce('全部关卡完成');
}

function restart() {
  game.score = 0;
  game.hintsUsed = 0;
  game.wrongClicks = 0;
  startLevel(0);
}

let lastTickSecond = -1;
function update(dt, now) {
  if (game.state !== 'playing') return;
  game.timeLeft -= dt;
  const s = Math.ceil(game.timeLeft);
  if (s <= 10 && s !== lastTickSecond && s > 0) {
    audio.tick();
    lastTickSecond = s;
  }
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.state = 'timeUp';
    audio.timeUp();
    announce('时间到');
  }
}

function frame(nowMs) {
  const now = nowMs;
  update(1 / 60, now);
  try {
    renderFrame(ctx, game, now);
  } catch (err) {
    console.error(err);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Scale the fixed logical canvas to the window, keeping aspect ratio.
function fit() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const scale = Math.min(w / CANVAS_W, h / CANVAS_H);
  canvas.style.width = `${Math.floor(CANVAS_W * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();
