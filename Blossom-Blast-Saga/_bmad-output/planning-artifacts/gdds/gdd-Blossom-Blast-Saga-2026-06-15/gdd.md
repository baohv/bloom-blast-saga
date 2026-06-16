---
title: 'Game Design Document: Blossom Blast Saga Clone'
author: baohv
game_type: Puzzle
target_platforms:
  - Web (Desktop browsers)
  - Web (Mobile browsers)
  - PWA
created: 2026-06-15
updated: 2026-06-15
version: 0.1
status: final
---

# Blossom Blast Saga Clone - Game Design Document

**Author:** baohv
**Game Type:** Puzzle (connect-flower, match-3 variant)
**Target Platform(s):** Web (Desktop + Mobile browsers), PWA

---

## Executive Summary

### Core Concept

A web-based casual puzzle game that recreates the core experience of King's **Blossom Blast Saga**. Players drag to connect adjacent flowers of the same color, clear boards by matching chains, and advance through four seasonal worlds of escalating difficulty. No install required — play directly in the browser.

### Target Audience

Casual web gamers aged 25-50, especially fans of King's saga games (Candy Crush, Blossom Blast, Farm Heroes) who want to play without installing an app. Play sessions of 5-15 minutes, 3-5 sessions per day.

### Unique Selling Points (USPs)

- **Zero install** — play in any browser, desktop or mobile, instantly
- **Connect-path matching** — drag-to-connect satisfaction, not swap-based
- **Seasonal worlds** — each season transforms the board visually and mechanically
- **Juicy feedback** — satisfying visual and audio juice on every chain

---

## Goals and Context

### Project Goals

1. Build a polished, playable clone of Blossom Blast Saga as a learning / portfolio project
2. Demonstrate proficiency in HTML5 Canvas / JavaScript game development
3. Ship a complete, playable vertical slice (1 world, 30 levels) within 2-4 months

### Background and Rationale

Blossom Blast Saga (King, 2023) has proven the connect-flower mechanic is engaging and commercially successful. Building a web-based clone removes install friction and lets the developer focus on core game feel, level design, and frontend engineering — ideal scope for a solo developer building a portfolio.

---

## Core Gameplay

### Game Pillars

1. **Satisfying Connect-Matching** — Drag-to-connect path matching is the entire game. Longer chains yield bigger rewards and more satisfying feedback. The feel of connecting flowers must be smooth, responsive, and juicy.
2. **Seasonal Progression** — Four distinct seasonal worlds (Spring, Summer, Autumn, Winter) that change the board's visual theme and introduce light rule variations. Each world feels fresh without requiring new mechanics.
3. **Bloom Meter** — A board-wide meta-layer that fills as the player matches flowers. When full, triggers a "Bloom" event — board-wide effects, bonus points, and visual celebration. This is the game's primary reward cadence beyond level completion.
4. **Power-ups from Play** — Power-ups (Watering Can, Sunflower Boost, etc.) are earned through skillful play (chains and bloom activations), not purchased. They provide strategic depth and break monotony.

### Core Gameplay Loop

```
See board → identify same-color clusters
    ↓
Drag to connect 2+ adjacent same-color flowers
    ↓
Release → chain clears → points + bloom meter fill
    ↓
Chain bonus (6+): special seed tile spawns
    ↓
Reach target score / clear target flowers → level complete
    ↓
Earn stars (1-3 based on score) → unlock next level
    ↓
Every 5-8 levels: progress through seasonal world
```

### Win/Loss Conditions

- **Win:** Clear all target flowers OR reach target score within allocated moves
- **Loss:** Run out of moves before meeting target. Player can retry the level.
- **Perfect:** Complete level with all moves remaining → 3 stars

---

## Game Mechanics

### Primary Mechanics

**Connect-Path Matching:**
- Player taps and drags across adjacent same-color flowers to build a connection path
- Minimum chain length: 2 flowers
- Maximum chain length: no hard limit (board size constrained)
- Adjacency: 4-directional (up, down, left, right) — no diagonals
- Release executes the match: connected flowers are cleared, new flowers drop from above

**Chain Bonus System:**
- 2-5 chain: standard match, base points
- 6+ chain: spawns a special "seed" tile on a random board position
- Seed tile: requires 1 match to activate → releases 3 bonus flowers (random colors)
- 8+ chain: rare — chance to spawn a Rainbow Potion wildcard tile

**Bloom Meter:**
- Each match fills the meter proportional to chain length
- 2-chain = 1 fill unit, 4-chain = 3 units, 6+ chain = 5 units
- When full → Bloom event triggers automatically
- Bloom event: all flowers on board animate + sparkle, bonus points awarded (chain length × 50), 3 random flowers convert to chainable matches
- Meter resets after bloom

**Special Tiles:**
| Tile | Effect | Trigger |
|---|---|---|
| Seed tile | Releases 3 bonus flowers when matched | 6+ chain |
| Rainbow Potion | Acts as wildcard (matches any color) | 8+ chain (rare) |
| Frozen tile (Winter) | Requires 2 matches to thaw and clear | Winter world only |
| Sun-charged tile (Summer) | Double points when matched | Summer world only |

### Controls and Input

- **Desktop:** Mouse click-and-drag. Press on first flower, drag across path, release to match.
- **Mobile:** Touch-and-drag. Same interaction via pointer events.
- **Visual feedback:** Path highlights in real-time as player drags. Invalid path (different color, gap) flashes red.
- **Accessibility:** Optional tap-to-select (tap first flower, tap adjacent flowers, tap last flower to confirm).

---

## Puzzle Game Specific Elements

### Core Puzzle Mechanics

**Primary mechanic:** Connect-path matching — drag to connect adjacent same-color flowers.

**Supporting mechanics:**
- Bloom meter with board-wide effect when full
- Seed tiles from long chains
- Seasonal rule variations (frozen tiles, sun-charged tiles, drifting leaves, vine growth)
- Power-ups earned from play

**Constraint systems:**
- Move limit per level (varies 10-25 moves)
- Board size fixed per level (7×9 grid)
- Target flower types must be cleared (some levels require specific colors)
- Season rules apply per world, not per level

### Puzzle Progression

**Tutorial levels (1-5):**
- Level 1: Match 2 flowers (no timer/move limit)
- Level 2: Match 3+ chains introduced
- Level 3: Bloom meter introduction
- Level 4: Target flowers introduction
- Level 5: Move limit introduced — first "real" puzzle

**Core concept levels (6-15):**
- Introduce seed tiles
- Introduce seasonal rule (Spring: extra vines grow from chains)
- Mix target types (score + specific flowers)
- Gradually tighten move limits

**Combined mechanic levels (16-25):**
- Two+ mechanics simultaneously (target flowers + move pressure + seasonal rule)
- Complex board layouts with blocked tiles
- Chain-or-die scenarios (level requires 6+ chain to get enough points)

**Expert levels (26-30):**
- Tight move limits with high score targets
- Multiple target flower types
- Seasonal rule at maximum intensity

### Level Structure

- **Worlds:** 4 (Spring, Summer, Autumn, Winter) + Endless mode
- **Levels per world:** 30 per world (120 total at full release)
- **Total MVP levels:** 30 (Spring world only)
- **Unlock progression:** Linear — complete level N to unlock level N+1
- **Star gates:** 1 star = pass, 3 stars cumulative = unlock boss level every 10 levels
- **Optional content:** None in MVP

### Player Assistance

- **Hint system:** Not in MVP. Post-MVP: highlight 1 valid connection path when player idles > 10s
- **Undo/Reset:** "Restart level" option only. No undo per move.
- **Skip puzzle:** Not in MVP (defeats the purpose for a learning project)
- **Tutorial:** Embedded in levels 1-5 with text prompts and forced sequences

### Replayability

- **Star goals:** 1-3 stars per level based on score threshold → encourages replay for perfect
- **Perfect level challenges:** Clear all flowers + achieve target score in remaining moves
- **Procedural generation:** Not in scope. Hand-crafted levels only.
- **Daily/weekly puzzles:** Post-MVP stretch goal

---

## Progression and Balance

### Player Progression

- **Linear level unlock:** Complete level N → unlock N+1
- **Stars per level:** 1 (pass) / 2 (score 1.5× target) / 3 (score 2× target)
- **Cumulative stars:** Unlock "boss levels" every 10 levels (25 stars needed for level 11 boss)
- **No player level / XP system:** Progression is purely level-based (keeping it simple for MVP)

### Difficulty Curve

- Levels 1-5: gentle introduction, impossible to fail
- Levels 6-15: moderate difficulty, move limits introduce pressure
- Levels 16-25: significant challenge, requires planning and chains
- Levels 26-30: expert — chain optimization needed for 3 stars
- Boss levels (every 10th level): special board with unique win condition and tighter moves
- World transition (level 31+): difficulty resets slightly for new season, then escalates faster

### Economy and Resources

- **No premium currency / IAP** — learning project
- **No lives / energy system** — play as much as you want
- **Coins:** Earned from level completion (3 stars = bonus coins). Used for... nothing in MVP (future: decoration purchases)
- **Power-up inventory:** Stored per session, not persisted (simplicity)

---

## Level Design Framework

### Level Types

| Type | Description | Frequency |
|---|---|---|
| **Score Attack** | Reach target score within move limit | 40% of levels |
| **Flower Harvest** | Clear X specific flower colors | 30% of levels |
| **Combo Focus** | Must achieve a 6+ chain to progress | 10% of levels |
| **Bloom Rush** | Trigger bloom meter X times | 10% of levels |
| **Boss Level** | Complex multi-condition board (every 10th level) | 10% of levels |

### Level Progression

- Worlds cycle Spring → Summer → Autumn → Winter → repeat with harder variants
- Each world introduces its seasonal rule as a tutorial-level experience
- Boss levels every 10 levels across all worlds
- Level design authored in a JSON level file: `{board_layout, move_limit, target_types, score_target, season_rule, special_tiles}`

---

## Art and Audio Direction

### Art Style

**Style:** 2D flat vector. Minimalist, clean, and colorful. No realistic textures or complex shading.

**Seasonal palettes:**
| Season | Background | Flowers | Accents |
|---|---|---|---|
| Spring 🌱 | Soft green gradient | Pastel pink, lavender, mint | Butterflies, dew drops |
| Summer ☀️ | Bright blue sky | Yellow, hot pink, orange | Sunbeams, heat shimmer |
| Autumn 🍂 | Warm amber | Red, gold, brown | Drifting leaves |
| Winter ❄️ | Ice blue / white | Cyan, silver, white | Frost sparkles, snowflakes |

**Assets required:**
- Flower sprites: 8 color variants (2 per season + 2 meta)
- Board tile background
- Seasonal background (4 variants)
- UI elements: buttons, star display, progress bar
- Bloom effect particles (simple circle particles)
- Power-up icons (5 icons)

**Implementation:** All assets drawn with Canvas 2D drawing primitives (circles, paths, gradients). No external image assets required — everything is generated code.

### Audio and Music

- **SFX:** Match confirm (light chime), chain bonus (ascending notes), bloom (celebratory swell), level complete (fanfare), level fail (soft descending tone), button click
- **Music:** One ambient background track per season (4 tracks total). Royalty-free or generated via browser Audio API.
- **Format:** Web Audio API with procedural tones for SFX. MP3/Ogg for music tracks.
- **No voice acting.**

---

## Technical Specifications

### Performance Requirements

- 60 FPS on modern desktop browsers (Chrome, Firefox, Edge, Safari)
- 30 FPS minimum on mobile browsers (5-year-old devices)
- Load time < 3s on broadband
- Single HTML file + JS bundle + CSS (no runtime downloads)

### Platform-Specific Details

- **Desktop:** Full mouse support, keyboard shortcut (R = restart level)
- **Mobile:** Touch events via pointer API. Viewport meta tag for scaling.
- **PWA:** Service Worker for offline capability. Manifest for install prompt.
- **Responsive:** Board auto-scales to viewport size. UI rearranges for portrait vs landscape.
- **Browser support:** Evergreen browsers only (Chrome 90+, Firefox 90+, Safari 15+, Edge 90+)

### Asset Requirements

- **All assets procedural** — drawn via Canvas 2D API. Zero external images.
- **Max canvas draw calls per frame:** < 100
- **JS bundle target:** < 500 KB (minified + gzipped)
- **No external dependencies** — vanilla JavaScript or minimal library

---

## Development Epics

### Epic Structure

See `epics.md` for the full epic breakdown.

**Epic summary:**

| Epic | Levels | Worlds | Power-ups | Est. Effort |
|---|---|---|---|---|
| E1: Core Engine | 0 | 0 | 0 | 3-4 weeks |
| E2: Gameplay Systems | 5 | 0 | 1 | 3-4 weeks |
| E3: Content - Spring World | 30 | 1 | 1 | 2-3 weeks |
| E4: Juice & Polish | 30 | 1 | 1 | 2-3 weeks |
| E5: Remaining Worlds | 120 | 4 | 5 | 4-6 weeks |
| E6: Web Distribution | 120 | 4 | 5 | 1-2 weeks |

**Total estimated effort:** 15-22 weeks (MVP: E1+E2+E3+E4 = 10-14 weeks)

---

## Success Metrics

### Technical Metrics

| Metric | Target |
|---|---|
| Desktop FPS | 60 FPS sustained |
| Mobile FPS | 30 FPS minimum |
| Load time | < 3s |
| JS bundle size | < 500 KB |
| Responsive layouts | Desktop + Mobile (portrait + landscape) |

### Gameplay Metrics

| Metric | Definition |
|---|---|
| Level completion rate | % of players who complete each level |
| Average attempts per level | Retries before success |
| Star distribution | % of 1-star / 2-star / 3-star completions |
| Session length | Average minutes per play session |
| Chain distribution | Distribution of chain lengths across all matches |

---

## Out of Scope (v1.0)

- No IAP, no ads, no monetization of any kind
- No online features, no leaderboards, no social features
- No account system, no cloud save
- No procedural level generation
- No daily/weekly challenges
- No narrative, no characters, no story
- No sound effects in first prototype (added in E4)
- No PWA offline support (E5 or Post-MVP)
- No mobile app wrappers (PWAs only)

---

## Assumptions and Dependencies

- [ASSUMPTION: 2-4 month timeline] Solo developer working evenings/weekends or part-time.
- [ASSUMPTION: Canvas 2D API] Sufficient for all visual effects. WebGL is optional fallback.
- [ASSUMPTION: Pointer Events API] Sufficient for both mouse and touch input.
- [ASSUMPTION: Phaser 3 or PixiJS] Framework choice depends on developer preference — both work for 2D Canvas games.
- [ASSUMPTION: No backend] All data saved to localStorage. No server.
- [ASSUMPTION: Hosting on itch.io / GitHub Pages] Static file hosting sufficient.
