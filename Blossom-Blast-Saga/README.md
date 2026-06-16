# 🌸 Bloom Blast Saga

A web-based connect-flower puzzle game — a clone of King's **Blossom Blast Saga** built with **Vanilla JavaScript + HTML5 Canvas 2D**.

> 🎮 **Play now:** Open in any browser at the dev server URL. No install needed.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🎯 **120 Levels** | 30 per season (Spring, Summer, Autumn, Winter) |
| 🔗 **Connect-Path Matching** | Drag to connect same-color flowers — not swap-based |
| 🌺 **Bloom Meter** | Fill by matching, trigger board-wide bloom effects |
| 🌟 **Chain Bonuses** | 6+ chain → Seed tile, 8+ chain → Rainbow Potion |
| 🌿 **4 Seasonal Worlds** | Each with unique rules (sun-charged tiles, leaves, frozen tiles) |
| ⚡ **Power-Ups** | Watering Can, Sunflower Boost, Butterfly Swarm |
| 💡 **Hint System** | Golden glow path after 10s idle |
| ♾️ **Endless Mode** | Procedurally generated levels after World 4 |
| 📅 **Daily Challenges** | Same seed = same level for everyone, every day |
| 📱 **PWA** | Install as app, play offline |
| 🎨 **SVG Flowers** | 6 unique flower types as crisp vector graphics |
| 🔧 **Level Editor** | Visual 7×9 grid designer with JSON export |

---

## 🚀 Quick Start

```bash
npm install
npm run dev      # Vite dev server → http://localhost:5173
```

Or without Vite:
```bash
npx serve .      # Static server
```

---

## 🧪 Tests

```bash
npm run test     # 124 unit tests
```

Browser tests (requires server running):
```bash
node tests/browser-test.mjs
```

---

## 🏛️ Architecture

```
src/
├── config.js         # Game constants
├── main.js           # Bootstrap + wiring
├── core/             # Foundation (EventBus, GameLoop, SceneManager, SaveManager)
├── scenes/           # Scene lifecycle (Menu, LevelIntro, Gameplay, LevelComplete)
├── puzzle/           # Game logic (Board, MatchDetector, BloomMeter, ChainBonus, PowerUp)
├── seasons/          # Strategy pattern (Spring, Summer, Autumn, Winter rules)
├── render/           # Canvas rendering (BoardRenderer, UIRenderer, Renderer, Particles, Tween)
├── audio/            # Web Audio procedural SFX (Synth, AudioManager)
├── input/            # Pointer Events drag handler (InputManager)
└── data/             # Level definitions + procedural generator
```

**Key design decisions:**
- **Zero frameworks** — Vanilla JS + Canvas 2D. No React, Phaser, or PixiJS.
- **Event Bus pattern** — Decoupled communication between systems.
- **Strategy pattern** — Seasonal rules are pluggable.
- **SVG vector flowers** — Procedural art via SVG, not image files.

---

## 📋 Project Status

- **MVP:** ✅ Complete (30 levels, core mechanics)
- **Content:** ✅ Complete (120 levels, 4 seasons)
- **Post-MVP:** ✅ Complete (power-ups, hints, endless, daily challenges)
- **Quality:** ✅ 124 unit tests, 8 browser tests, 3 code reviews
- **Ship:** 🔜 Ready to deploy

---

## 🛠️ Built With

- **Engine:** HTML5 Canvas 2D + Vanilla JavaScript (ES Modules)
- **Dev Server:** Vite
- **Audio:** Web Audio API (procedural synthesis)
- **Art:** Inline SVG vector graphics
- **Tests:** Node `node --test` + Playwright
- **PWA:** Service Worker + Web App Manifest

---

## 📦 Git History (13 commits)

```
feat: level editor tool
feat: endless mode, daily challenges, procedural generation
feat: 90 new levels + SeasonManager integration
feat: Post-MVP seasonal worlds, power-ups, hint system
test: scenes, audio, input tests
feat: tests, documentation, configuration
feat: PWA support + SVG flower assets
feat: input, audio, entry point
feat: rendering pipeline
feat: scenes and game flow
feat: puzzle mechanics
feat: initial game scaffold
chore: gitignore
```

---

## 👤 Author

**baohv** — Solo developer

---

## 📄 License

This is a learning/portfolio project. Not affiliated with King.com.
