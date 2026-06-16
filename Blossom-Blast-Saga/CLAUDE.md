---
title: 'Blossom Blast Saga — CLAUDE.md'
description: 'Project conventions, architecture, and patterns for maintaining the game'
---

## Project Overview

Vanilla JS + HTML5 Canvas 2D connect-flower puzzle game. Clone of King's Blossom Blast Saga. Single-player browser game, no build step.

- **Server:** `npm run dev` (Vite) or `npx serve .`
- **Test:** `node --test tests/*.test.js` (124 tests)
- **Syntax check:** `find src -name '*.js' -exec node --check {} \;`

## Architecture

**Board:** 7×9 grid (config.js: BOARD_COLS=7, BOARD_ROWS=9). Tile size: 64px.
**State machine:** SceneManager with lifecycle: `enter()` → `update(dt)` → `render(ctx)` → `exit()`.
**Communication:** Global EventBus (`src/core/EventBus.js`), singleton `bus`.
**Game flow per move:** `input → match → animate → chain bonus → bloom → fill → cascade → win/loss`.
**Season rules (strategy pattern):** `{ applyMove(board, tiles), onBloom(board), getModifiers() }`.

## File Map

| Path | Purpose | Lines |
|---|---|---|
| `src/config.js` | All game constants (board size, colors, thresholds) | 25 |
| `src/main.js` | Bootstrap: wiring, scene transitions, event handlers | 256 |
| `src/core/EventBus.js` | Global pub/sub: on/emit/off | 61 |
| `src/core/GameLoop.js` | rAF loop with dt capping | 78 |
| `src/core/SceneManager.js` | Scene state machine (switch, update, render) | 108 |
| `src/core/SaveManager.js` | localStorage persistence (progress, settings) | 151 |
| `src/scenes/GameplayScene.js` | Main orchestrator (~1375 lines — god scene) | 1375 |
| `src/puzzle/Board.js` | 7×9 grid model, gravity fill, flower type restriction | 234 |
| `src/puzzle/MatchDetector.js` | BFS flood-fill match detection, frozen/rainbow handling | 261 |
| `src/puzzle/BloomMeter.js` | Fill gauge with auto-bloom trigger | 78 |
| `src/puzzle/ChainBonus.js` | Seed tile (6+) and Rainbow Potion (8+) rewards | 179 |
| `src/puzzle/PowerUp.js` | Watering Can, Sunflower Boost, Butterfly Swarm | 134 |
| `src/render/BoardRenderer.js` | Canvas grid + SVG flower images + seasonal indicators | 780 |
| `src/render/UIRenderer.js` | HUD: score, moves, bloom meter, buttons, overlays | 550 |
| `src/render/Renderer.js` | Master render orchestrator + seasonal backgrounds | 412 |
| `src/input/InputManager.js` | Pointer Events drag handler (mouse + touch) | 243 |
| `src/audio/Synth.js` | Web Audio procedural SFX generator | 306 |
| `src/data/levels.js` | 120 level definitions across 4 seasons | 545 |
| `src/data/procedural.js` | Endless mode + daily challenge generator | 134 |

## Key Patterns

- **Event names:** kebab-case strings (`'level-complete'`, `'drag-end'`)
- **Classes:** PascalCase (`class Board`). Methods: camelCase (`findMatches()`)
- **Constants:** UPPER_SNAKE in config.js (`BOARD_COLS = 7`)
- **Singletons:** `bus`, `save`, `audio`, `particles`, `tween`
- **Season rule files:** `SpringRules.js`, `SummerRules.js`, `AutumnRules.js`, `WinterRules.js`
- **New season:** Add file implementing SeasonRules interface + register in `SeasonManager.js`
- **New power-up:** Add to `POWER_UPS` map + case in `activatePowerUp()` switch
- **All imports:** Named exports only. No default exports except Renderer/Synth/UIRenderer.

## Testing

- **Unit tests:** Node built-in `node --test`
- **Browser tests:** Playwright (`node tests/browser-test.mjs`)
- **Test files:** `tests/tile.test.js`, `tests/board.test.js`, `tests/matchdetector.test.js`,
  `tests/bloommeter.test.js`, `tests/scenes-audio-input.test.js`, `tests/browser-test.mjs`

## Common Commands

```bash
npm run dev       # Vite dev server (port 5173, opens browser)
npm run test      # Run all unit tests (node --test)
npm run build     # Production build to dist/
```
