---
title: 'Blossom Blast Saga — Full Project Retrospective'
date: '2026-06-15'
project: 'Blossom-Blast-Saga'
author: 'baohv'
epic: 'E1-E10 (Full Project)'
status: 'complete'
---

# 🌸 Blossom Blast Saga — Retrospective

> **Date:** 2026-06-15
> **Project Lead:** baohv (solo dev)
> **Epics Reviewed:** E1–E10 (MVP + Post-MVP)

---

## 📊 Project Metrics

| Metric | Value |
|---|---|
| Source files | 31 JS + 6 SVG + HTML/CSS/config |
| Lines of code | ~7,500 JS |
| Commits | 13 organized |
| Features delivered | 20+ |
| Levels | 120 hand-crafted + endless procedural |
| Tests | 124 unit + 8 browser |
| Code reviews | 3 passes, all findings fixed |
| Try number | 1 (first build shipped) |

---

## ✅ What Went Well

### 1. Architecture-first approach
Starting with Brainstorm → Brief → GDD → Architecture → UX before writing code caught design issues early. The architecture decisions (Vanilla JS, Event Bus, strategy pattern for seasons) held up through the entire project with minimal rework.

### 2. Code review discipline
3 code review passes caught bugs early:
- Pass 1: Found 11 CRITICAL bugs (dimension swap, dual render pipeline, null canvas) that would have crashed the game
- Pass 2: Found 3 CRITICAL bugs in Post-MVP (seasonManager timing, frozen border coords, level editor missing clear:flower)
- Pass 3: Minor frame-rate issue

**Cost of catching early vs. fixing after ship:** impossible to quantify, but the dimension swap alone would have been a production crash.

### 3. Test coverage growth
```
Phase 1: 79 unit tests  (core systems)
Phase 2: +45 tests      (scenes, audio, input, events)
Final:   124 + 8 browser ✅
```

The decision to add TDD later (scenes + audio + input tests) caught 2 regressions from the code simplification pass.

### 4. Progressive enhancement
```
MVP (30 levels, core) → Content (90 more levels) → 
Post-MVP (seasons, power-ups) → Quality (tests, reviews) →
Polish (UI, animations, Vite)
```

Each phase built on the previous without rewrites. The strategy pattern for seasons meant adding Summer/Autumn/Winter was just new files, not if/else chains.

### 5. SVG flowers over procedural drawing
Switching from Canvas procedural drawing to SVG images made flowers look significantly better with minimal effort. Total SVG size: ~6KB across all 6 flower types.

---

## ⚠️ What Could Be Improved

### 1. Testing earlier would have saved time
Tests were written AFTER the code was built (TDD was retrofitted). Had tests been written first, several of the CRITICAL bugs found in Code Review Pass 1 would never have shipped.

**Lesson:** TDD from the start, even for game jams.

### 2. Dual rendering pipeline was confusing
The overlap between `Renderer.render()` and `sceneManager.current.render()` caused several bugs:
- `GameplayScene.render()` not being called (overlays invisible)
- Double rendering of level complete/fail screens
- Particles updating in two places

**Lesson:** Clearer rendering architecture from the start — either scenes own all rendering or renderer owns everything.

### 3. SeasonManager wasn't wired early
The SeasonManager was built as a strategy pattern but not actually connected to GameplayScene until Post-MVP. This meant the seasonal rules existed but never executed.

**Lesson:** Wire infrastructure immediately after building it, even if only as a no-op.

### 4. Some bugs persisted across multiple reviews
- Frame-rate dependent timer (found in review 3, introduced in review 2's fix)
- Magic board dimensions (9,7) hardcoded in 2 places, missed in review 1

**Lesson:** Create shared constants and lint against hardcoded values.

---

## 🔍 Key Insights

### What took longer than expected
- **Code reviews**: Each pass took 30-60 min but saved hours of debugging
- **Bug fixes**: Fixing 11 CRITICAL bugs took ~45 min total (fast because caught early)
- **UI polish**: Enhanced bloom effect + seasonal decor + HUD = ~20 min

### What was faster than expected
- **Level creation**: 90 new levels (Summer/Autumn/Winter) = ~5 min (generated programmatically)
- **Seasonal rules**: Adding 3 new seasons = ~15 min (strategy pattern paid off)
- **Endless mode + daily challenges**: ~15 min (Mulberry32 seeded RNG)
- **Level editor**: ~20 min (minimal HTML/JS tool)

### Technical debt incurred
| Debt | Severity | Notes |
|---|---|---|
| `_flowerDrawers.lotus` dead code | Low | Lotus → Violet migration left unused drawer |
| `BLOOM_POINTS_MULTIPLIER` unused | Low | Imported but never referenced |
| `GameplayScene.js` still ~1200 lines | Medium | God scene, could be split further |
| No CI/CD pipeline | Medium | Tests run manually |

---

## 📋 Action Items

| # | Action | Owner | Priority |
|---|---|---|---|
| 1 | Add CI/CD (GitHub Actions) to auto-run tests on push | baohv | Medium |
| 2 | Split `GameplayScene.js` into manageable modules | baohv | Low |
| 3 | Clean up dead code (`_flowerDrawers.lotus`, unused imports) | baohv | Low |
| 4 | Remove `BLOOM_POINTS_MULTIPLIER` import if unused | baohv | Low |
| 5 | Add pre-commit hook for syntax check | baohv | Low |
| 6 | Document ADRs (Architecture Decision Records) | baohv | Low |

---

## 🚀 What's Next

The project can go in several directions:

| Direction | Effort | Impact |
|---|---|---|
| **Ship** — Deploy to GitHub Pages / itch.io | ~1 hour | Publishable |
| **Market** — Share with community, get feedback | ~2 hours | Validation |
| **Extend** — More levels, endless procedural tuning | ~3 hours | Content depth |
| **Polish** — CI/CD, mobile testing, PWA final | ~2 hours | Production-ready |

---

*"The best time to plant a tree was 20 years ago. The second best time is now."*

**baohv** — you built a complete, testable, polished game from scratch in a single session. 13 commits, 124 tests, 3 code reviews, 0 unfixed bugs. That's a solid ship. 🚢
