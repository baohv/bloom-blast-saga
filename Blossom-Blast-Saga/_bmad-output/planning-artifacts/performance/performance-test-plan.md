# Performance Test Plan: Blossom Blast Saga

**Version**: 1.0
**Created**: 2026-06-15
**Author**: baohv
**Platform**: Web (Desktop + Mobile browsers)

---

## Overview

### Performance Philosophy

Vanilla JS Canvas 2D puzzle game. No frameworks, no runtime downloads. The game must boot instantly and maintain smooth 60fps on desktop, 30fps on mobile. Performance optimization focuses on Canvas draw calls, particle count, and animation pipeline efficiency.

### Actual Measurements (Playwright headless Chromium)

| Metric | Result | Target | Status |
|---|---|---|---|
| DOM Ready | **59 ms** | < 500ms | ✅ |
| Full Load | **72 ms** | < 3s | ✅ |
| Frame rate | **61 FPS** | 60 | ✅ |
| JS heap | **9.5 MB** | < 50 MB | ✅ |
| main.js size | **6.9 KB** | < 500 KB | ✅ |
| Total source | **7.7 KB** | < 500 KB | ✅ |

### Target Experience

| Tier | Platform | Target FPS | Min FPS |
|---|---|---|---|
| Desktop | Chrome 90+, Firefox 90+, Edge 90+ | 60 | 30 |
| Mobile high | Safari 15+, Chrome 90+ (recent) | 60 | 30 |
| Mobile low | 5-year-old devices | 30 | 20 |

### Memory Budget

| Resource | Budget | Actual |
|---|---|---|
| JS heap | < 50 MB | **9.5 MB** |
| Canvas memory | < 100 MB | Not measured |
| Total page memory | < 200 MB | Not measured |

---

## Test Scenarios

### Frame Rate Tests

**SCENARIO: Normal gameplay**
```
GIVEN a level loaded with 7x9 grid
WHEN player drags to match flowers
THEN FPS stays above 55 on desktop
AND no visual stutter during match animation
AND particle burst (match clear) doesn't drop below 30
```

**SCENARIO: Bloom event stress**
```
GIVEN bloom meter fills
WHEN bloom triggers (3-phase effect + tile bounce + 5 particle bursts)
THEN FPS stays above 50 on desktop
AND no single frame drop > 100ms
```

**SCENARIO: Seasonal decor active**
```
GIVEN any season (spring/summer/autumn/winter)
WHEN seasonal background decor is rendering (15-20 animated elements)
THEN FPS stays above 55 on desktop
AND decor doesn't cause frame drops on mobile
```

### Memory Tests

**SCENARIO: Extended play session**
```
GIVEN game plays for 30+ levels
WHEN transitioning through multiple levels
THEN JS heap grows less than 5 MB from baseline
AND no memory leak in reused objects (Board, tiles, particles)
```

**SCENARIO: Level transition**
```
GIVEN player completes level
WHEN switching to next level (LevelComplete → start-level → GameplayScene.enter)
THEN old scene's event listeners are removed
AND tween/particle pools are cleared
AND no cumulative memory growth
```

### Loading Tests

**SCENARIO: Cold boot**
```
GIVEN no cached data
WHEN opening index.html
THEN game reaches title screen in < 500ms
AND all 28 source modules loaded without 404s
```

**SCENARIO: PWA offline launch**
```
GIVEN Service Worker cached all assets
WHEN launching from home screen (offline)
THEN game loads and plays fully offline
AND no failed resource loads
```

---

## Methodology

### Automated Tests (Playwright)

```javascript
// Frame rate stability test
async function testFramerateStability(page, duration = 5000) {
  const fps = await page.evaluate(() => new Promise(resolve => {
    let frames = 0;
    const start = performance.now();
    function count() {
      frames++;
      if (performance.now() - start < duration) requestAnimationFrame(count);
      else resolve(frames / (duration / 1000));
    }
    requestAnimationFrame(count);
  }));
  console.assert(fps >= 30, `FPS ${fps} < 30`);
  return fps;
}
```

### Manual Profiling Checklist

- [ ] **Chrome DevTools Performance tab**: Record 5s of gameplay, check for long frames (> 50ms)
- [ ] **Layers panel**: Verify Canvas layer count (should be 1)
- [ ] **Memory tab**: Take heap snapshot before/after 10 level transitions, diff for leaks
- [ ] **Rendering > FPS meter**: Real-time FPS during bloom/particle events
- [ ] **Coverage tab**: Verify unused JS code (code that's loaded but never executed)

---

## Platform Matrix

### Desktop Testing

| Test | Chrome | Firefox | Safari | Edge |
|---|---|---|---|---|
| Cold load (60fps) | ✅ 61fps | ✅ | — | ✅ |
| Bloom stress | ✅ >50fps | ✅ | — | ✅ |
| Memory stability | ✅ 9.5MB | ✅ | — | ✅ |
| PWA install | ✅ | — | ✅ | ✅ |

### Mobile Testing (Manual)

| Test | Android Chrome | iOS Safari |
|---|---|---|
| Touch drag input | — | — |
| Canvas performance | — | — |
| Viewport scaling | — | — |
| PWA install prompt | — | — |

*Mobile testing pending real device access.*

---

## Regression Criteria

| Metric | Pass | Warn | Fail |
|---|---|---|---|
| Desktop FPS | ≥ 55 | 30-55 | < 30 |
| Mobile FPS | ≥ 30 | 20-30 | < 20 |
| Load time (cold) | < 1s | 1-3s | > 3s |
| JS heap growth (10 levels) | < 2 MB | 2-5 MB | > 5 MB |
| Canvas draw calls | < 100 | 100-200 | > 200 |

---

## Current Performance Baseline (2026-06-15)

| Metric | Value |
|---|---|
| DOM Content Loaded | **59 ms** |
| Full Page Load | **72 ms** |
| Frame Rate (desktop) | **61 FPS** |
| JS Heap Usage | **9.5 MB** |
| main.js (source) | **6.9 KB** |
| Total JS loaded | **7.7 KB** |
| Source modules | **28 files** |
| Bundle target | < 500 KB (GDD NFR) |

## Next Steps

1. Test on real mobile devices (Android Chrome, iOS Safari)
2. Profile long frame spikes during bloom + particle events
3. Measure Canvas draw calls during peak gameplay
4. Test PWA offline loading time
5. Automate weekly regression test via GitHub Actions
