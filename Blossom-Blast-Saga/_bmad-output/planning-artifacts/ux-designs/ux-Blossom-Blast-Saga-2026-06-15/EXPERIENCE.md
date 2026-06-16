---
status: draft
created: 2026-06-15
updated: 2026-06-15
design_ref: DESIGN.md
sources:
  - gdd: '_bmad-output/planning-artifacts/gdds/gdd-Blossom-Blast-Saga-2026-06-15/gdd.md'
  - architecture: '_bmad-output/planning-artifacts/architecture/game-architecture.md'
---

# EXPERIENCE.md — Blossom Blast Saga Clone

## Foundation

- **Form-factor:** Web (Desktop + Mobile browsers), PWA
- **Target devices:** Desktop (mouse), Mobile (touch), any screen ≥ 375px width
- **Input modalities:** Pointer Events (unified mouse + touch), keyboard (R = restart)
- **Rendering:** Full Canvas 2D — no DOM UI (spine references `{design_ref}` for visual tokens)
- **Engine:** Vanilla JS with ES6 modules — no UI framework
- **Session model:** No login, no cloud save. Progress persisted to localStorage. Play any time, pick up where you left off.
- **Monetization:** None. Pure portfolio/learning project.

## Information Architecture

### Screen Flow

```
[MENU] Title + Play button
  │ click Play
  ▼
[LEVEL INTRO] "Level N" + objective (auto-dismiss ~2s)
  │
  ▼
[GAMEPLAY] Board + HUD (score, moves, bloom meter)
  │                     │
  │ win (score ≥ target) │ lose (moves ≤ 0)
  ▼                     ▼
[LEVEL COMPLETE]      [LEVEL FAIL]
  Stars (1-3★)         "Out of Moves"
  + Next button         + Retry button
  │                     │
  └──── both → back to GAMEPLAY (next or same level)

[STALEMATE] (board has no valid moves)
  "No More Moves!"
  → Reshuffle Board (randomise tiles)
  → Give Up (→ LEVEL FAIL)
```

### HUD Information Hierarchy

| Priority | Element | Position | Always visible? |
|---|---|---|---|
| 1 | Score | Top center | Yes |
| 2 | Moves remaining | Top left | Yes |
| 3 | Bloom meter | Top right | Yes |
| 4 | Level number | Top right (in meter area) | Yes |

The HUD is deliberately minimal — no minimap, no inventory, no character stats. The board is the star.

## Voice and Tone

- **Friendly and encouraging.** "Level Complete!" not "Victory". "Out of Moves" not "You Failed".
- **No narrative.** No character dialogue, no tutorial text in character voice.
- **Instructional tone (levels 1-5):** Objective text is direct and imperative — "Match 2 flowers of the same color", "Fill the bloom meter".

## Component Patterns

See `{design_ref}` for visual specs. This section covers behavior only.

### Button
- **Hover:** Slightly lighter shade (CSS filter or Canvas color shift)
- **Press:** Scale 0.95 + instant feedback
- **Disabled:** `{design_ref.components.button.textColor}` at 0.3 alpha, no hover effect

### Score Display
- Large centered number
- Updates immediately on match with brief scale pop (1.0 → 1.15 → 1.0 over 200ms)
- Animated comma formatting for 1,000+

### Bloom Meter
- Horizontal bar fills left to right
- Visual pulse when fill > 75%
- On full: flash effect + auto-trigger bloom

## State Patterns

| State | Visual | Behavior |
|---|---|---|
| Idle (awaiting input) | Board fully visible, HUD normal | Pointer events active |
| Matched (animating) | Tiles scaling down + fading | Input disabled, wait for animation |
| Falling (fill gaps) | Tiles dropping with bounce | Input disabled, wait for gravity |
| Bloom | Full-screen golden flash overlay | Input disabled, 800ms delay |
| Win | Dark overlay, stars animate in | "Next" button after animation |
| Lose | Dark overlay, red title | "Retry" button after animation |
| Stalemate | Orange warning overlay | "Reshuffle" or "Give Up" buttons |

## Interaction Primitives

### Drag-to-Connect
1. Pointer down on a flower tile → tile highlights (glow border)
2. Drag across adjacent same-color tiles → path preview line + highlighted tiles
3. Release → execute match if path ≥ 3 tiles
4. If path < 3 or different color → preview fades, no match, input returns to idle
5. If drag leaves board → cancel gracefully, no match
6. Backtrack supported: drag back over previous tile removes it from path

### Tap (Overlay Buttons)
- Buttons are simple rect hit-tests in Canvas space
- Active area = button rect + 8px padding (finger-friendly)
- Transition on tap: immediate (no long-press, no double-tap)

## Game Feel & Juice

| Event | Visual | Audio | Haptic (touch) |
|---|---|---|---|
| Basic match (2-5 chain) | Scale down + fade (300ms) + particle burst | Pleasant chime | — |
| Long chain (6+) | Ascending note particles | Ascending pitch notes | — |
| Bloom trigger | Full-screen radial gold flash + particle ring | Celebratory sweep | — |
| Level complete | Dark overlay + star animation (bounce entrance) | Victory fanfare | — |
| Level fail | Dark overlay, red text fade-in | Descending tone | — |
| Button press | Scale 0.95 | Click sound | — |

## Key Flows

### Flow: First-time player (Anna, casual gamer, on her phone during commute)

1. Anna opens the game link → sees **Menu** with "Bloom Blast" title and Play button
2. Taps Play → sees **Level Intro** — "Level 1 • Reach 500 pts" for ~2 seconds
3. Board appears. She sees colored flowers. She tries tapping one, then another
4. Discovers drag-to-connect by accident → flowers clear, score numbers pop up
5. Plays through levels 1-5 easily, building confidence
6. Level 6: first real challenge — she loses on first try. **Level Fail** screen shows "Out of Moves" with Retry button
7. She retries, plays more carefully, makes a 6-chain by accident → seed tile appears, surprise!
8. Completes level with 2 stars → **Level Complete** with animated stars
9. Taps Next → continues playing
10. **Climax:** Level 10 boss level — she retries 3 times, finally wins with 3 stars. Feels great.

### Flow: Returning player (baohv, testing build)

1. Opens game → previous progress loaded from localStorage
2. Taps Play → **Level Intro** shows level 16 (next unplayed)
3. Notices bloom meter filling, triggers bloom event → full-screen flash
4. Board reaches stalemate → orange overlay "No More Moves!" with Reshuffle and Give Up
5. Taps Reshuffle → board randomises, play continues
6. Taps Give Up → Level Fail screen → taps Retry

## Accessibility Floor

- All interactive targets ≥ 44px (button height)
- Score and move counter use high-contrast white text on dark background
- No rapid flashing (no animations > 3Hz)
- Bloom flash is radial gradient, not stroboscopic
- Star progress indicated by both color (gold) and shape (filled vs outline)
- Color is not the only indicator for match groups (same color = same flower shape)
- Reduced motion consideration: all animations are < 500ms (cannot be disabled in MVP)
- Sound is not required to play (essential game feedback is visual)
- Audio volume controllable via browser (not in-game in MVP)

## Out of Scope (v1.0)

- No settings screen (sound toggle, music volume — browser controls only)
- No pause menu (no timer, player can close tab)
- No hint system
- No level select screen
- No achievements
- No animation/video cutscenes
- No onboarding tutorial sequence beyond level 1-5 gradual introduction
