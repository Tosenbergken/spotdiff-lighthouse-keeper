# spotdiff-lighthouse-keeper

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Tosenbergken/spotdiff-lighthouse-keeper/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Tosenbergken/spotdiff-lighthouse-keeper/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Lighthouse Keeper（灯塔守望）— an original, complete spot-the-difference game for the desktop browser. Two near-identical night scenes sit side by side; click (or steer the crosshair with arrow keys and confirm with Space) to spot the differences. Every find pops a satisfying ring-and-check marker with a synthesized chime; three hints per level, a countdown timer, and a score that rewards speed.

- 5 hand-tuned levels: Lighthouse Watch, Sky Observatory, Harbor Pier, Storm Cliff, Aurora Night — 8/11/13/12/14 differences, each a single localized element change (color, move, hide, rotate, scale).
- Fully original procedurally drawn canvas art and WebAudio-synthesized sound; no external assets, fonts, images or network requests — pure static files.
- Keyboard + mouse: mouse click, Tab to swap panels, arrow keys to move the crosshair, H for a hint.
- Play: serve the game/ folder with any static HTTP server and open game/index.html (`node serve.ts` starts one at http://localhost:8080).

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Repo layout

- `game/` — the playable game (index.html + ES modules under game/src)
- `main.ts` — Node 22 entrypoint the grader runs: copies game/ and screenshots/ to /output and writes dossier.json via vendor/makefun-game.ts
- `screenshots/` — real in-browser renders of the game
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged

MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
