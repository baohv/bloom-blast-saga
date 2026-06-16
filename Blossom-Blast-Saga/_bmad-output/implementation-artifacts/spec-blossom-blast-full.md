---
title: 'Blossom Blast Saga Clone — Full Build'
type: 'feature'
created: '2026-06-15'
status: 'in-progress'
baseline_commit: 'NO_VCS'
context:
  - '_bmad-output/planning-artifacts/gdds/gdd-Blossom-Blast-Saga-2026-06-15/gdd.md'
  - '_bmad-output/planning-artifacts/architecture/game-architecture.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** No existing codebase. A complete web-based clone of King's Blossom Blast Saga needs to be built from scratch — a connect-flower puzzle game with seasonal worlds, bloom meter, chain bonuses, and full visual polish.

**Approach:** Build a Vanilla JavaScript + HTML5 Canvas 2D game following the established architecture — ES6 modules, Event Bus pattern, By-Feature structure. Deliver a playable MVP: 30 levels in Spring world, core mechanics, visual juice, and basic audio.

## Boundaries & Constraints

**Always:**
- Zero external dependencies — no frameworks, no libraries, no CDN scripts
- All visual assets procedurally drawn via Canvas 2D API
- Pointer Events API for unified mouse + touch input
- localStorage for save data
- ES6 modules — no build step, no bundler
- Files must follow the architecture's naming and structure conventions

**Ask First:**
- Adding new game mechanics beyond what's in the GDD
- Changing the board size from 7×9
- Adding monetization, ads, or online features
- Adding external audio/image asset files

**Never:**
- No Phaser, PixiJS, or any game framework
- No backend, no server, no database
- No TypeScript compilation step
- No IAP, ads, or monetization

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Player drags valid path | Pointer down + drag across 2+ same-color adjacent flowers | Path highlights in real-time. On release: flowers clear with animation, score updates, bloom meter fills | Invalid tile (different color) → path breaks, flash red indicator |
| Player drags invalid path | Drag to non-adjacent or different-color tile | Path preview stops, no match occurs. Tiles unselect | Nothing — input resets cleanly |
| Bloom meter fills | Match chain fills meter to 100% | Bloom event triggers: board sparkles, bonus points, 3 random flowers convert | Meter overflow handled — excess fill rolls over |
| Level completed normally | Reach target score or clear target flowers | Win screen shows stars (1-3). Next level unlocks | N/A |
| Level failed | Run out of moves before meeting target | Fail screen offers retry. No progress lost | N/A |
| Save data missing | First load with empty localStorage | Game starts at level 1, stars = 0 | Initializes default save state |
| Browser resize | Window or orientation changes | Board auto-scales to fill viewport. Responsive layout | Canvas redraws on next frame |
| Mobile touch input | Touch events instead of mouse | Same drag behavior via Pointer Events. No double-tap zoom | Prevent default on touch events |

</frozen-after-approval>

## Code Map

- `index.html` -- Entry point. ES module script tag, viewport meta, PWA manifest link
- `src/config.js` -- Game constants: board size (7×9), colors, timing, thresholds, tile size
- `src/main.js` -- Bootstrap: init canvas, create core systems, start game loop
- `src/core/GameLoop.js` -- requestAnimationFrame loop with variable timestep (dt)
- `src/core/SceneManager.js` -- State machine: enter/update/render/exit lifecycle
- `src/core/EventBus.js` -- Global on/emit/off event system
- `src/core/SaveManager.js` -- localStorage read/write for progress + settings
- `src/scenes/MenuScene.js` -- Title screen with Play button
- `src/scenes/GameplayScene.js` -- Main puzzle scene orchestrator
- `src/scenes/LevelIntroScene.js` -- "Level N" banner + objective
- `src/scenes/LevelCompleteScene.js` -- Star results (1-3★) + next/retry
- `src/puzzle/Board.js` -- 7×9 grid model: tiles, state, gravity fill
- `src/puzzle/MatchDetector.js` -- Adjacency check (4-dir), chain length
- `src/puzzle/BloomMeter.js` -- Fill tracking, auto-trigger bloom event
- `src/puzzle/Tile.js` -- Tile entity: type, state, special properties
- `src/puzzle/ChainBonus.js` -- 6+ chain → seed tile, 8+ → Rainbow Potion
- `src/seasons/SeasonManager.js` -- Rule dispatcher per world
- `src/seasons/SpringRules.js` -- Extra vine growth
- `src/render/Renderer.js` -- Master render orchestrator
- `src/render/BoardRenderer.js` -- Draw grid, tiles, path preview
- `src/render/ParticleSystem.js` -- Bloom + match clear particles
- `src/render/UIRenderer.js` -- Score, bloom meter, stars, buttons
- `src/render/Tween.js` -- Custom tween engine (.to, easing)
- `src/audio/AudioManager.js` -- SFX + music controller
- `src/audio/Synth.js` -- Web Audio procedural tone generation
- `src/input/InputManager.js` -- Pointer Events handler
- `src/data/levels.js` -- 30 Spring world level definitions

## Tasks & Acceptance

**Execution:**
- [ ] `src/config.js` -- Define all game constants (board size, colors, timing, thresholds)
- [ ] `src/core/EventBus.js` -- Build global event system with on/emit/off
- [ ] `src/core/GameLoop.js` -- Build requestAnimationFrame game loop with dt
- [ ] `src/core/SceneManager.js` -- Build scene state machine with lifecycle
- [ ] `src/core/SaveManager.js` -- Build localStorage save/load system
- [ ] `src/puzzle/Tile.js` -- Create tile entity (type, state, special)
- [ ] `src/puzzle/Board.js` -- Create 7×9 grid model with gravity fill
- [ ] `src/puzzle/MatchDetector.js` -- Build 4-directional adjacency + chain detection
- [ ] `src/puzzle/BloomMeter.js` -- Build fill tracking + bloom trigger
- [ ] `src/puzzle/ChainBonus.js` -- Build seed tile + Rainbow Potion logic
- [ ] `src/seasons/SeasonManager.js` + `SpringRules.js` -- Build seasonal rule system
- [ ] `src/render/Tween.js` -- Build custom tween engine
- [ ] `src/render/BoardRenderer.js` -- Build board + tile renderer with procedural flowers
- [ ] `src/render/ParticleSystem.js` -- Build particle system for effects
- [ ] `src/render/UIRenderer.js` -- Build UI rendering (score, bloom meter, stars, buttons)
- [ ] `src/render/Renderer.js` -- Build master renderer orchestrator
- [ ] `src/audio/Synth.js` -- Build Web Audio procedural tone generator
- [ ] `src/audio/AudioManager.js` -- Build SFX + music controller
- [ ] `src/input/InputManager.js` -- Build Pointer Events input handler
- [ ] `src/data/levels.js` -- Author 30 Spring world levels
- [ ] `src/scenes/MenuScene.js` -- Build title screen scene
- [ ] `src/scenes/LevelIntroScene.js` -- Build level intro scene
- [ ] `src/scenes/GameplayScene.js` -- Build main gameplay scene orchestrator
- [ ] `src/scenes/LevelCompleteScene.js` -- Build level complete scene
- [ ] `src/main.js` -- Build bootstrap init + wire everything together
- [ ] `index.html` -- Create entry point HTML with responsive viewport

**Acceptance Criteria:**
- Given a clean browser, when index.html loads, then the title screen appears
- Given the title screen, when Play is clicked, then the first level intro is shown
- Given the level intro, when it fades, then the game board renders (7×9 grid with flowers)
- Given the game board, when the player drags across 2+ same-color adjacent flowers, then the path highlights and the flowers clear on release
- Given a match clears, when chains are 6+, then a seed tile spawns
- Given matches accumulate, when the bloom meter fills, then a bloom event triggers with particles
- Given the level objective is met, when the last move completes, then the level complete screen shows with star rating
- Given the level fails, when moves run out, then the fail screen offers retry
- Given level 1-30, when each is loaded, then valid board layouts, move limits, and targets are present
- Given browser resize, when the window changes size, then the board scales proportionally
- Given mobile device, when the player touches and drags, then the same input behavior works

## Verification

**Commands:**
- Open `index.html` in a browser (Chrome/Firefox/Safari) via `npx serve .` or any static file server
- No build step — just open or serve

**Manual checks:**
- Game loads without errors (check browser console)
- Title screen renders with Play button
- Level intro displays correctly
- Board renders 7×9 grid with colored flower tiles
- Drag-to-connect works (mouse + touch)
- Flowers clear with animation on match
- Bloom meter fills and triggers bloom event
- Level complete/fail screens appear correctly
- Responsive scaling works on resize and mobile viewport
- Save/load persists progress across page reload
