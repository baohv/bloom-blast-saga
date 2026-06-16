# Development Epics — Blossom Blast Saga Clone

---

## E1: Core Engine

**Goal:** Establish the rendering pipeline, input handling, and board data model.

**Est. Effort:** 3-4 weeks

**Stories:**
1. Project scaffold — HTML entry, JS module structure, dev server
2. Canvas renderer — draw grid, background, flower tiles
3. Board data model — grid state (7×9), flower types (enum), tile states
4. Input system — pointer events (mouse + touch), drag tracking, path preview rendering
5. Camera / viewport — auto-scale board to fill screen, responsive layout
6. Level data system — JSON level definitions, level loader
7. Flower dropping animation — gravity fill after match clear

**Acceptance:** A 7×9 board renders on screen. Clicking and dragging draws a path preview. Releasing clears matched flowers. New flowers fill from top.

---

## E2: Gameplay Systems

**Goal:** Implement the core rule systems — scoring, bloom meter, chain bonus, move limit.

**Est. Effort:** 3-4 weeks

**Stories:**
1. Match detection — validate adjacency, detect chain length
2. Scoring system — points per flower, chain multiplier
3. Bloom meter — fill tracking, bloom event trigger and animation
4. Chain bonus — detect 6+ chains, spawn seed tile
5. Seed tile — activation mechanic, bonus flower release
6. Move counter — decrement per match, level end on zero
7. Level win/loss — target score check, star calculation (1-3)
8. Restart level — reset board state, retry

**Acceptance:** Player can complete 5 tutorial levels with win/loss conditions. Bloom meter fills and triggers. Seed tiles spawn from long chains.

---

## E3: Content — Spring World

**Goal:** Author 30 hand-crafted levels for the Spring world.

**Est. Effort:** 2-3 weeks

**Stories:**
1. Level design tooling — JSON format, layout editor (or manual)
2. Levels 1-5: Tutorial sequence (flow: basic match → chains → bloom → targets → moves)
3. Levels 6-10: Core concept — seed tiles, score targets, moderate move limits
4. Levels 11-15: Combined challenge — multi-target levels
5. Levels 16-20: Hard levels — tight move limits, complex boards
6. Levels 21-25: Expert levels — chain optimization required
7. Level 30: Boss level — special board, multi-condition win
8. Spring visual theme — pastel palette, butterfly particle effects

**Acceptance:** 30 playable levels from tutorial to expert. Boss level at level 30. All levels have correct move limits and score targets.

---

## E4: Juice & Polish

**Goal:** Make the game feel good — animations, particles, sound, UI polish.

**Est. Effort:** 2-3 weeks

**Stories:**
1. Match clear animation — flower pop + particle burst (per color)
2. Chain reaction visual — cascading clear animation
3. Bloom event — full-screen particle celebration, camera shake
4. Score popup — floating score numbers for each match
5. Sound system — Web Audio procedural tones for effects
6. Background music — ambient track (Spring theme)
7. UI polish — animated menus, star display, progress bar
8. Transition screens — level intro, level complete, level fail
9. Bloom meter UI — animated fill bar with sparkle effect

**Acceptance:** Every match produces satisfying feedback. Bloom event feels celebratory. UI is smooth and responsive.

---

## E5: Summer World — Sun-Charged Tiles

**Goal:** Implement the Summer world (levels 31-60) with sun-charged tiles mechanic, golden visual theme, and 30 hand-crafted levels.

**FR Coverage:** FR1, FR2, FR8
**Est. Effort:** 2-3 weeks

**Stories:**
1. **E5-S1: Season Manager Refactor** — Refactor SeasonManager to support all 4 seasons with clean plugin architecture; SummerRules, AutumnRules, WinterRules as new files following SpringRules interface. Default fallback to Spring for unregistered seasons.
2. **E5-S2: Summer Rules + Visual Theme** — Sun-charged tiles (double points when matched, gold glow effect). Create `src/seasons/SummerRules.js`. Add summer seasonal decor (sunbeams, heat shimmer) to Renderer. Summer particle colors (gold, yellow). Yellow/orange palette per DESIGN.md.
3. **E5-S3: Summer Levels (31-60)** — 30 Summer levels: introduce sun-charged tiles gradually (levels 31-35 tutorials), mix with score/clearFlower targets (36-50), tight move limits + sun-tile optimization required (51-60). Boss level at 40, 50, 60.

**Acceptance:** Sun-charged tiles award double points and glow. Summer levels 31-60 are playable with correct difficulty curve.

---

## E6: Autumn World — Drifting Leaves

**Goal:** Implement the Autumn world (levels 61-90) with drifting leaf cover mechanic, amber visual theme, and 30 levels.

**FR Coverage:** FR1, FR3
**Est. Effort:** 2-3 weeks

**Stories:**
1. **E6-S1: Autumn Rules** — 2-3 random tiles covered by leaf overlay on level start. Dragging through a leaf peels it (no extra move cost). Bloom uncovers all leaves. Create `src/seasons/AutumnRules.js`.
2. **E6-S2: Autumn Visual Theme** — Amber/orange palette per DESIGN.md. Drifting leaf particles in background. Leaf overlay drawn as SVG/path on BoardRenderer.
3. **E6-S3: Autumn Levels (61-90)** — 30 Autumn levels: introduce leaf mechanic (61-65), mixed challenges (66-80), expert leaf management (81-90). Boss levels at 70, 80, 90.

**Acceptance:** Leaves cover tiles and peel on drag. Bloom uncovers all leaves. Levels 61-90 playable.

---

## E7: Winter World — Frozen Tiles

**Goal:** Implement the Winter world (levels 91-120) with frozen tile 2-hit mechanic, ice blue theme, and 30 levels.

**FR Coverage:** FR1, FR4
**Est. Effort:** 2-3 weeks

**Stories:**
1. **E7-S1: Winter Rules** — Frozen tiles need 2 matches (hp: 2). First match = cracked visual. Bloom thaws all frozen tiles by 1 HP. Create `src/seasons/WinterRules.js`. Frozen tile already supported in Tile.js (hp=2), MatchDetector (hp>1 check), and _afterMatchAnimation (HP decrement logic exists).
2. **E7-S2: Winter Visual Theme** — Ice blue/white palette per DESIGN.md. Snowflake particles. Frozen tile ice border + crack overlay in BoardRenderer. Aurora background effect.
3. **E7-S3: Winter Levels (91-120)** — 30 Winter levels: introduce frozen tiles (91-95), strategic thaw planning (96-110), expert ice management (111-120). Boss levels at 100, 110, 120.

**Acceptance:** Frozen tiles require 2 matches. Crack visual on first hit. Bloom thaws. Levels 91-120 playable.

---

## E8: Power-Ups Expansion

**Goal:** Add Sunflower Boost and Butterfly Swarm power-ups to the existing PowerUp system.

**FR Coverage:** FR5
**Est. Effort:** 1-2 weeks

**Stories:**
1. **E8-S1: Sunflower Boost** — Clears an entire row + column intersecting at the selected tile. Respects seed burst and frozen HP. Triggers gravity fill + cascade.
2. **E8-S2: Butterfly Swarm** — Randomly reassigns all tile types (preserving level flower pool). Auto-cascades resulting matches. Retries up to 10x if no valid moves after shuffle.

**Acceptance:** Both power-ups functional, earnable through play, displayed in HUD pill per UX5.

---

## E9: Polish & Hint System

**Goal:** Add idle hint system and general quality-of-life improvements.

**FR Coverage:** FR6
**Est. Effort:** 1-2 weeks

**Stories:**
1. **E9-S1: Hint System** — Track idle timer in GameplayScene.update(). After 10s without input, highlight a valid 3+ connect path with pulsing glow. Hint disappears on first pointerdown. No hint shown during stalemate.
2. **E9-S2: World transition screen** — Animated seasonal reveal between worlds (Spring→Summer→Autumn→Winter). Uses existing LevelIntroScene pattern.

**Acceptance:** Hint appears after 10s idle. World transition plays between season changes.

---

## E10: PWA & Distribution

**Goal:** Complete PWA support and prepare for public deployment.

**FR Coverage:** FR7
**Est. Effort:** 1 week

**Stories:**
1. **E10-S1: PWA Completion** — beforeinstallprompt event handling, offline play verification, manifest icon sizing, splash screen. Service Worker updated to handle all assets.
2. **E10-S2: Performance Optimization** — Profile Canvas draw calls, batch render, optimize particle count. Target 30fps on 5-year-old mobile devices.
3. **E10-S3: Deployment** — GitHub Pages auto-deploy, itch.io page. Verify touch input on real mobile devices.
