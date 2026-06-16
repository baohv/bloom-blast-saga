---
# Tokens
colors:
  brand:
    primary: '#FF6B8A'
    secondary: '#FFD93D'
    accent: '#6BCB77'
  ui:
    bg: '#1a1a2e'
    surface: 'rgba(255,255,255,0.08)'
    text:
      primary: '#FFFFFF'
      secondary: 'rgba(255,255,255,0.7)'
      disabled: 'rgba(255,255,255,0.3)'
  feedback:
    success: '#4CAF50'
    error: '#F44336'
    warning: '#FFA500'
    star: '#FFD700'
    starEmpty: 'rgba(255,255,255,0.15)'
typography:
  fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
  title: 'bold 48px {fontFamily}'
  subtitle: 'bold 36px {fontFamily}'
  heading: 'bold 32px {fontFamily}'
  body: '16px {fontFamily}'
  small: '12px {fontFamily}'
rounded:
  button: 8
  cell: 4
  modal: 20
spacing:
  xs: 4
  sm: 8
  md: 16
  lg: 24
  xl: 32
animated:
  durationFast: 200
  durationNormal: 300
  durationSlow: 800
  easing: easeOutCubic
  easingBounce: easeOutBounce
components:
  button:
    height: 44
    minWidth: 120
    paddingX: 24
    fill: solid
    stroke: none
    textColor: '#FFFFFF'
    textWeight: bold
  progressBar:
    height: 12
    borderRadius: 6
    fill: gradient
    glowWhenFull: true
  star:
    size: 32
    filled: '#FFD700'
    empty: 'rgba(255,255,255,0.15)'
  modal:
    bg: 'rgba(0,0,0,0.55)'
    blur: false
    entranceAnimation: scaleIn
---

# DESIGN.md — Blossom Blast Saga Clone

## Brand & Style

A cozy, floral casual puzzle game. The visual identity is warm, inviting, and colorful — built around garden and nature motifs. No realistic graphics; everything is flat vector procedural art drawn with Canvas 2D primitives.

**Design principles:**
- Cozy and approachable, not cold or minimalist
- Color communicates game state (warm tones for progress, muted for empty)
- Every interaction produces satisfying visual feedback
- Seasonal variety without breaking visual consistency

## Colors

### Brand palette
| Token | Value | Usage |
|---|---|---|
| `{colors.brand.primary}` | `#FF6B8A` | Main brand — rose pink, titles, decorative elements |
| `{colors.brand.secondary}` | `#FFD93D` | Accent — tulip yellow, bloom effects, star fills |
| `{colors.brand.accent}` | `#6BCB77` | Growth — daisy green, success states, bloom meter |

### UI palette
| Token | Value | Usage |
|---|---|---|
| `{colors.ui.bg}` | `#1a1a2e` | Menu background, modal overlay base |
| `{colors.ui.surface}` | `rgba(255,255,255,0.08)` | Grid cell background (checkerboard) |
| `{colors.ui.text.primary}` | `#FFFFFF` | Primary text |
| `{colors.ui.text.secondary}` | `rgba(255,255,255,0.7)` | Secondary text, labels |
| `{colors.ui.text.disabled}` | `rgba(255,255,255,0.3)` | Disabled state text |

### Feedback palette
| Token | Value | Usage |
|---|---|---|
| `{colors.feedback.success}` | `#4CAF50` | Reshuffle button, Next level button |
| `{colors.feedback.error}` | `#F44336` | Give up button, fail screen title |
| `{colors.feedback.warning}` | `#FFA500` | Stalemate screen title |
| `{colors.feedback.star}` | `#FFD700` | Filled star rating |
| `{colors.feedback.starEmpty}` | `rgba(255,255,255,0.15)` | Empty star rating |

### Seasonal palettes (background gradients)
| Season | Top | Bottom |
|---|---|---|
| Spring | `#87CEEB` | `#E8F5E9` |
| Summer | `#4A90D9` | `#FFE0B2` |
| Autumn | `#FF8C42` | `#FFF3E0` |
| Winter | `#B0BEC5` | `#ECEFF1` |

### Flower colors (procedural)
| Flower | Hex |
|---|---|
| Rose | `#FF6B8A` |
| Tulip | `#FFD93D` |
| Daisy | `#6BCB77` |
| Lily | `#4D96FF` |
| Orchid | `#9B59B6` |
| Lotus | `#FF8C42` |

## Typography

**Family:** `{typography.fontFamily}` — system-first, no external font loads.

| Token | Value | Usage |
|---|---|---|
| `title` | `bold 48px {family}` | Main screen title |
| `subtitle` | `bold 36px {family}` | Secondary title |
| `heading` | `bold 32px {family}` | Overlay headings |
| `body` | `16px {family}` | Body text, labels |
| `small` | `12px {family}` | Version, hints |

## Layout & Spacing

- Base canvas: 480×720 (portrait-first)
- Board grid: 7 columns × 9 rows, 64px tiles
- Grid offset Y: 80px from top (space for HUD)
- HUD bar: full width at screen top

## Shapes

| Token | Value | Usage |
|---|---|---|
| `{rounded.button}` | 8px | Buttons |
| `{rounded.cell}` | 4px | Grid cell background |
| `{rounded.modal}` | 20px | Modal/overlay cards |

## Components

### Button
- Height: 44px
- Min width: 120px
- Rounded rect (8px radius)
- Fill: solid `{colors.feedback.success}` or `{colors.feedback.error}`
- Text: white, bold, 16px
- States: idle → hover (slightly lighter) → pressed (scale 0.95)

### Progress Bar (Bloom Meter)
- Height: 12px
- Full width bar, right-aligned
- Border radius: 6px
- Fill: gradient from `{colors.brand.primary}` to `{colors.brand.secondary}`
- Glow effect when fill > 80%

### Star
- Size: 32px
- Filled: `{colors.feedback.star}` with golden glow
- Empty: `{colors.feedback.starEmpty}`

### Modal Overlay
- Background: `{colors.modal.bg}`
- Entrance: scale 0.5 → 1.0 + fade in over 300ms

## Do's and Don'ts

- **Do** use seasonal gradients for background variety
- **Do** keep HUD minimal — score, moves, bloom meter only
- **Don't** use external image assets — all visuals are Canvas procedural
- **Don't** add UI chrome that distracts from the board
- **Do** make every match feel satisfying with particle response
