// Differences: turns a level's diff list into panel-B overrides and answers
// "which diff did the player click?".
//
// Overrides map: diffId -> override object consumed by scenes.js hooks
// (color/hide/add/move/rotate/scale — see scenes.js header).
//
// IMPORTANT: every diff carries its OWN explicit value (levels.js), so each
// difference is a single local element changing — one object recoloured,
// removed, moved, rotated or resized. There is deliberately NO palette-wide
// shift: the two panels share one global palette and differ only at the
// listed elements.

export function buildOverrides(level) {
  const map = {};
  for (const d of level.diffs) {
    switch (d.kind) {
      case 'color':
        map[d.id] = { kind: 'color', value: d.value ?? '#d890b8' };
        break;
      case 'hide':
        map[d.id] = { kind: 'hide' };
        break;
      case 'add':
        map[d.id] = { kind: 'add' };
        break;
      case 'move':
        map[d.id] = { kind: 'move', dx: d.dx ?? 0, dy: d.dy ?? 0 };
        break;
      case 'rotate':
        map[d.id] = { kind: 'rotate', value: d.angle ?? 0 };
        break;
      case 'scale':
        map[d.id] = { kind: 'scale', value: d.factor ?? 1 };
        break;
      default:
        map[d.id] = { kind: 'color', value: d.value ?? '#ff00ff' };
    }
  }
  return map;
}

/** Per-level entry point; the level index is unused now because every value
 *  is already explicit and distinct inside levels.js itself. */
export function buildOverridesFor(level, _variant) {
  return withHooks(buildOverrides(level));
}

/** Wrap the raw diff->override map in the hook interface scenes.js draws with. */
function withHooks(map) {
  return {
    color: (id, dflt) => {
      const o = map[id];
      return o && o.kind === 'color' ? o.value : dflt;
    },
    on: (id, dflt = true) => {
      const o = map[id];
      if (!o) return dflt;
      if (o.kind === 'hide') return false;
      if (o.kind === 'add') return dflt === undefined ? true : dflt;
      return dflt;
    },
    offset: (id) => {
      const o = map[id];
      return o && o.kind === 'move' ? o : { dx: 0, dy: 0 };
    },
    angle: (id, dflt) => {
      const o = map[id];
      return o && o.kind === 'rotate' ? dflt + o.value : dflt;
    },
    scale: (id, dflt) => {
      const o = map[id];
      return o && o.kind === 'scale' ? dflt * o.value : dflt;
    },
  };
}

/**
 * Empty override map: panel A's scene draw sees every hook at its default.
 */
export function emptyOverrides() {
  return {
    color: (_id, dflt) => dflt,
    on: (_id, dflt = true) => dflt,
    offset: () => ({ dx: 0, dy: 0 }),
    angle: (_id, dflt) => dflt,
    scale: (_id, dflt) => dflt,
  };
}

/**
 * Hit test in normalised panel coordinates; returns the diff or null.
 */
export function findDiff(level, nx, ny, foundSet) {
  let best = null;
  let bestD = Infinity;
  for (const d of level.diffs) {
    if (foundSet.has(d.id)) continue;
    const dx = nx - d.x;
    const dy = ny - d.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= Math.max(d.r, 0.05) && dist < bestD) {
      best = d;
      bestD = dist;
    }
  }
  return best;
}

/** True when the click landed on a real diff location (already-found excluded). */
export function isDiffLocation(level, nx, ny, foundSet) {
  return findDiff(level, nx, ny, foundSet) !== null;
}

/** Next unfound diff, used by the hint system. */
export function nextUnfound(level, foundSet) {
  return level.diffs.find((d) => !foundSet.has(d.id)) ?? null;
}

export function remainingCount(level, foundSet) {
  return level.diffs.length - foundSet.size;
}
