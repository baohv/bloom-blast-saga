# Game Logic Documentation — Blossom Blast Saga Clone

> **Last updated:** 2026-06-15
> **Flower types:** rose, tulip, daisy, lily, orchid, violet (💧 lotus → violet fixed)
> **PWA:** ✅ Service Worker + manifest.json added
> **Engine:** Vanilla JS + HTML5 Canvas 2D (no framework)

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Core Game Loop](#2-core-game-loop)
3. [Board & Grid System](#3-board--grid-system)
4. [Match Detection](#4-match-detection)
5. [Scoring & Bloom Meter](#5-scoring--bloom-meter)
6. [Chain Bonuses](#6-chain-bonuses)
7. [Seasonal Rules](#7-seasonal-rules)
8. [Input System](#8-input-system)
9. [Scene Flow](#9-scene-flow)
10. [Save System](#10-save-system)
11. [Audio System](#11-audio-system)
12. [Power-Up System](#12-power-up-system)
13. [PWA Support](#13-pwa-support)
14. [Key Constants](#14-key-constants)
15. [Event Reference](#15-event-reference)

---

## 1. Architecture Overview

### Module Map

```
main.js (bootstrap)
  ├── core/
  │   ├── GameLoop.js       — rAF loop with variable dt
  │   ├── SceneManager.js   — state machine for scenes
  │   ├── EventBus.js       — global pub/sub
  │   └── SaveManager.js    — localStorage persistence
  ├── scenes/
  │   ├── MenuScene.js      — title + play button
  │   ├── LevelIntroScene.js— "Level N" + countdown
  │   ├── GameplayScene.js  — main game orchestrator (~1100 lines)
  │   └── LevelCompleteScene.js — win/lose + stars
  ├── puzzle/
  │   ├── Board.js          — 7×9 grid model + gravity
  │   ├── Tile.js           — tile factory + enums
  │   ├── MatchDetector.js  — BFS flood-fill match finder
  │   ├── BloomMeter.js     — fill gauge
  │   └── ChainBonus.js     — seed tile + rainbow potion
  ├── seasons/
  │   ├── SeasonManager.js  — rule dispatcher
  │   └── SpringRules.js    — spring-specific modifiers
  ├── render/
  │   ├── Renderer.js       — master render orchestrator
  │   ├── BoardRenderer.js  — board grid + procedural flowers
  │   ├── UIRenderer.js     — score, moves, bloom meter, overlays
  │   ├── ParticleSystem.js — particle pool (circle/star/petal)
  │   └── Tween.js          — custom tween engine
  ├── audio/
  │   ├── Synth.js          — Web Audio API procedural SFX
  │   └── AudioManager.js   — volume control + mute
  ├── input/
  │   └── InputManager.js   — Pointer Events drag handler
  ├── data/
  │   └── levels.js         — 30 Spring world level definitions
  ├── config.js             — all game constants
  └── main.js               — entry point, wiring
```

### Communication Pattern

All modules communicate through a global **Event Bus** (singleton):

```javascript
import { bus } from '../core/EventBus.js';

// Subscribe
bus.on('match', ({ chain, points }) => { /* react */ });

// Unsubscribe
bus.off('match', handler);

// Publish
bus.emit('match', { chain: 4, points: 200 });
```

---

## 2. Core Game Loop

**File:** `src/core/GameLoop.js`

### Flow

```
requestAnimationFrame
  → calculate delta time (capped at 100ms)
  → sceneManager.update(dt)      — update active scene
  → renderer.render(gameState)   — draw background + board + particles
  → sceneManager.current.render(ctx) — draw scene overlays
```

### Key Details

- Variable timestep: `dt = min(now - lastTime, 100ms)`
- If `dt < 0` (clock adjustment), clamped to 0
- No fixed physics step needed — puzzle game has no continuous physics

---

## 3. Board & Grid System

**File:** `src/puzzle/Board.js`

### Grid Structure

```
Dimensions: 7 columns × 9 rows (config.js: BOARD_COLS=7, BOARD_ROWS=9)
Tile size: 64px
Grid offset Y: 80px (space for HUD)
```

The grid is a 2D array: `grid[row][col]`. Each cell contains a **tile object** or `null`.

### Tile Object

```javascript
{
  row, col,           // grid position
  type,               // flower type: 'rose' | 'tulip' | 'daisy' | 'lily' | 'orchid' | 'lotus'
  state,              // 'idle' | 'selected' | 'matched' | 'falling'
  special,            // null | 'seed' | 'rainbow' | 'frozen' | 'charged'
  hp,                 // 1 (2 for frozen — 2-hit mechanic)
  alpha, scale,       // visual animation properties
  selected,           // visual highlight flag (set by InputManager)
  y, fallProgress     // animation state for falling
}
```

**See:** `src/puzzle/Tile.js` — `createTile()` factory + enums

### Gravity (fillGaps)

After matched tiles are removed, `fillGaps()`:
1. Compacts each column downward (stable partition)
2. Spawns new random tiles at the top (with `state: 'falling'`)
3. New tiles animate in via tween engine

The board is guaranteed to have no `null` cells after `fillGaps()`.

### Flower Type Restriction

Each level defines which flower types appear. The `Board` constructor accepts `{ flowerTypes: [...] }` and all random spawns are limited to that pool.

### Flower Types

| Type | Color (hex) | Drawing |
|---|---|---|
| Rose | `#FF6B8A` | Overlapping circles + spiral center |
| Tulip | `#FFD93D` | U-shaped bezier cup + stamen |
| Daisy | `#6BCB77` | 10 elliptical petals + textured center |
| Lily | `#4D96FF` | 6 long pointed petals + trumpet |
| Orchid | `#9B59B6` | Butterfly shape + lateral wings + lip |
| Violet | `#72DDF7` | 5 rounded petals + darker center |

---

## 4. Match Detection

**File:** `src/puzzle/MatchDetector.js`

### Algorithm: BFS Flood-Fill

1. Iterate every cell in the grid
2. For each unvisited cell, start a BFS exploring orthogonally (4-dir) connected tiles of the **same type**
3. Groups with ≥ 3 tiles (`MATCH_THRESHOLD`) are returned as match groups
4. Continue until all cells visited

```javascript
export function findMatches(board) {
  // Returns: [ [tile, tile, tile], [tile, tile, tile, tile], ... ]
}
```

### Special Tile Handling

| Tile Type | Match Behavior |
|---|---|
| **Seed** | Matches normally by underlying type. On match → `burstSeed()` releases 3 random flowers to adjacent empty cells |
| **Rainbow** | Matches **any** colour — bridges different-colour groups in BFS |
| **Frozen** | With `hp > 1`: BFS skips them (can't match yet). With `hp === 1`: matches normally. HP decrements in `_afterMatchAnimation` |
| **Charged** | Matches normally by type |

### Stalemate Detection

`hasValidConnectPath(board)` — scans for any 3+ same-type connected tiles. If none exist, the board has no valid moves and a stalemate overlay is shown (player chooses Reshuffle or Give Up).

---

## 5. Scoring & Bloom Meter

**File:** `src/scenes/GameplayScene.js` (lines 476-510)

### Scoring

| Match Type | Points |
|---|---|
| Per tile matched | `BASE_POINTS_PER_TILE` = 10 |
| Chain bonus (6+) | +5 per tile |
| Rainbow bonus | +100 |
| Cascade per tile | `CASCADE_POINTS_PER_TILE` = 5 |
| Bloom bonus | `BLOOM_BONUS_POINTS` = 500 |

### Star Calculation

```javascript
function calcStars(score, targetScore) {
  const ratio = score / targetScore;
  if (ratio >= STAR_THRESHOLDS[2]) return 3;  // 2.0× target
  if (ratio >= STAR_THRESHOLDS[1]) return 2;  // 1.5× target
  return 1;                                     // 1.0× target
}
```

### Bloom Meter

**File:** `src/puzzle/BloomMeter.js`

- Capacity: 20 units
- Fill per chain length:
  | Chain | Fill |
  |---|---|
  | 2 | 1 |
  | 3 | 1 |
  | 4 | 3 |
  | 5 | 3 |
  | 6+ | 5 |
- When full → bloom event triggers automatically
- Bloom event: bonus points + particle ring + 3 random tiles convert to different type

---

## 6. Chain Bonuses

**File:** `src/puzzle/ChainBonus.js`

### Seed Tile (6+ chain)
- Spawns a Seed tile at a random empty cell near the board center
- Seed tile: looks like a gold-dotted tile, marked `special: 'seed'`
- When matched later: `burstSeed()` releases 3 random flowers to adjacent empty cells

### Rainbow Potion (8+ chain)
- Grants a Rainbow Potion (signalled via return value)
- When matched: matches any colour (bridging different match groups)

---

## 7. Seasonal Rules

**File:** `src/seasons/SeasonManager.js` + `src/seasons/SpringRules.js`

### Architecture

```javascript
interface SeasonRules {
  applyMove(board, matchedTiles): void
  onBloom(board): void
  getModifiers(): object
}
```

### Spring (MVP only)
| Trigger | Effect |
|---|---|
| `applyMove` | 30% chance per matched tile to spawn a bonus flower in an adjacent empty cell |
| `onBloom` | All Seed tiles on board activate instantly, releasing their bonus flowers |

Summer, Autumn, Winter are stubbed (`null`) — post-MVP.

---

## 8. Input System

**File:** `src/input/InputManager.js`

### Drag-to-Connect

1. **pointerdown:** Record starting tile, begin path
2. **pointermove:** Extend path if next tile is orthogonally adjacent AND same type (or Rainbow). Supports backtracking
3. **pointerup:** Emit `'drag-end'` with the completed path array of `{row, col}` objects
4. **pointercancel:** Cancel drag, clear selection highlights

### Key Rules
- Minimum path length: 3 tiles (`MIN_MATCH = 3`)
- No diagonal adjacency — only up/down/left/right
- Same type required (except Rainbow which matches any)
- Input disabled during animations (match → fill → cascade loop)

---

## 9. Scene Flow

```
MENU
  │ (Play)
  ▼
LEVEL INTRO (2s auto-dismiss)
  │ (intro-complete)
  ▼
GAMEPLAY (main loop)
  │           │
  ▼           ▼
COMPLETE    FAIL
  │           │
  └─┬─┘       │
    │         │
    ▼         ▼
  (Next level / Retry → back to GAMEPLAY)
```

### State Machine (GameplayScene)

| Phase | Description | Input Enabled |
|---|---|---|
| `idle` | Waiting for player drag | ✅ |
| `matching` | Tiles animating clear | ❌ |
| `bloom` | Bloom event active | ❌ |
| `filling` | Tiles falling (gravity) | ❌ |
| `stalemate` | No valid moves | ❌ (buttons only) |
| `win` / `lose` | Level ended | ❌ |

### Cascade Loop

After gravity fill, the game checks for new matches automatically:
```
match → remove → fill → check matches → if found → cascade (remove + fill) → repeat
```

This continues until no more matches exist, then returns to `idle`.

---

## 10. Save System

**File:** `src/core/SaveManager.js`

### Data Structure

```json
{
  "progress": { "1": 3, "2": 2, "3": 1, ... },
  "coins": 500,
  "settings": { "sfx": 0.8, "music": 0.5 }
}
```

### Methods
| Method | Purpose |
|---|---|
| `getLevelStars(level)` | Returns star rating (0-3) |
| `setLevelStars(level, stars)` | Only updates if higher (no downgrade) |
| `addCoins(amount)` | Add/subtract coins (clamped to 0) |
| `getSettings(key)` | Get user setting with fallback to default |
| `getProgress()` | Get full progress map (public alternative to `_data`) |
| `reset()` | Clear all save data |

---

## 11. Audio System

### Files
- `src/audio/Synth.js` — Web Audio API procedural SFX generator
- `src/audio/AudioManager.js` — thin wrapper with play/mute/volume

### Sounds
| Sound | Trigger | Description |
|---|---|---|
| `match` | Any match | C5+E5 sine chime |
| `chain` | 6+ chain | Ascending semitone notes |
| `bloom` | Bloom meter full | Sawtooth sweep + major chord |
| `complete` | Level win | C-E-G-C arpeggio + chord |
| `fail` | Level lose | Descending 440→110Hz |
| `click` | Button press | Double-tap at 800/1200Hz |

### AudioContext Initialization
AudioContext is lazy-initialized on first user interaction (browser autoplay policy). `audio.initOnInteraction()` is called on first click in `main.js`.

---

## 12. Power-Up System

**File:** `src/puzzle/PowerUp.js`

### Watering Can (MVP)
- **Granted:** On level completion (1 per win)
- **Effect:** Replaces all tiles in a 3×3 area with random types, clearing special properties
- **Display:** HUD pill next to bloom meter showing 💧 "Water"
- **Usage:** Via gamepad left bumper / keyboard `Q` / touch button (Post-MVP)

```javascript
activatePowerUp('watering_can', board, { row: 3, col: 4 });
```

## 13. PWA Support

### Files
- `manifest.json` — Web App Manifest (standalone mode, theme color #FF6B8A)
- `sw.js` — Service Worker (precaches all 28 source files for offline play)

### Service Worker Strategy
- **Install:** Precaches all JS modules and index.html
- **Activate:** Cleans old caches
- **Fetch:** Cache-first, network fallback (offline play after first visit)

### Register
In `index.html`:
```html
<script>
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
</script>
```

## 14. Key Constants

**File:** `src/config.js`

| Constant | Value | Purpose |
|---|---|---|
| `BOARD_COLS` | 7 | Board width |
| `BOARD_ROWS` | 9 | Board height |
| `TILE_SIZE` | 64 | Tile pixel size |
| `MIN_MATCH` | 3 | Minimum match chain |
| `BLOOM_CAPACITY` | 20 | Bloom meter max fill |
| `STAR_THRESHOLDS` | [1.0, 1.5, 2.0] | Score multipliers for stars |
| `CHAIN_FILL` | [0, 1, 3, 5] | Bloom fill by chain length (index = chain-2) |
| `GRID_OFFSET_Y` | 80 | Top padding for HUD |
| `ANIM_DURATION` | 300 | Default animation ms |

---

## 15. Event Reference

**File:** `src/core/EventBus.js`

| Event | Payload | Emitter | Listener(s) |
|---|---|---|---|
| `'drag-end'` | `Array<{row, col}>` | InputManager | GameplayScene |
| `'match'` | `{ chain, points }` | GameplayScene | Score, BloomMeter, Audio |
| `'bloom'` | — | BloomMeter | GameplayScene |
| `'play-sound'` | `'match'\|'chain'\|'bloom'\|'complete'\|'fail'\|'click'` | Any | AudioManager |
| `'level-complete'` | `{ level, score, stars, won }` | GameplayScene | main.js → LevelCompleteScene |
| `'start-level'` | `levelData` | LevelCompleteScene | main.js → LevelIntroScene |
| `'start-game'` | — | MenuScene | main.js |
| `'intro-complete'` | — | LevelIntroScene | main.js → GameplayScene |
| `'go-to-menu'` | — | LevelCompleteScene | main.js → MenuScene |
| `'canvas-click'` | `{ x, y }` | main.js (canvas listener) | LevelCompleteScene, GameplayScene |
| `'board-bloom'` | — | GameplayScene | Renderer (flash effect) |
