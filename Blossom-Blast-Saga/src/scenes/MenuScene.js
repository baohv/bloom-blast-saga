/**
 * MenuScene — the title screen for Blossom Blast Saga.
 *
 * Displays the game title, a Play button, and animated floating flowers
 * drifting across the background.  Listens for canvas-click events on the
 * EventBus to detect button presses and emits `'start-game'` when the
 * Play button is tapped.
 *
 * @module MenuScene
 */

import { bus } from '../core/EventBus.js';
import { FLOWER_COLORS, FLOWER_TYPES } from '../config.js';

/** Number of floating petals on the menu. */
const NUM_PETALS = 20;

export class MenuScene {
  constructor() {
    /** @type {Object} State object consumed by external renderers. */
    this.state = {
      scene: 'menu',
      buttons: [],
    };

    /** @private Animated floating petals. */
    this.petals = [];

    /** @private Buttons with hit bounds. */
    this.buttons = [];

    /** @private Bound handler reference for cleanup. */
    this._onClick = this._onCanvasClick.bind(this);
  }

  // ── Lifecycle ─────────────────────────────────────────────────────

  /** @param {Object} [data] - Unused for menu. */
  enter() {
    this.state = {
      scene: 'menu',
      buttons: [
        { id: 'play', x: 0, y: 400, w: 200, h: 52, label: 'Play', color: '#FF6B8A' },
        { id: 'daily', x: 0, y: 470, w: 200, h: 44, label: 'Daily Challenge', color: '#6BCB77' },
      ],
    };

    // Generate floating petal data
    this.petals = [];
    for (let i = 0; i < NUM_PETALS; i++) {
      this.petals.push({
        x: Math.random() * 500,
        y: Math.random() * 700,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -0.1 - Math.random() * 0.2,
        phase: Math.random() * Math.PI * 2,
        amplitude: 10 + Math.random() * 20,
        size: 3 + Math.random() * 5,
        color: this._randomPastel(),
        alpha: 0.3 + Math.random() * 0.4,
        rotation: Math.random() * Math.PI * 2,
        dr: (Math.random() - 0.5) * 0.02,
      });
    }

    // Store button bounds for hit testing
    this.buttons = [
      { id: 'play', x: 240, y: 400, w: 200, h: 52 },
      { id: 'daily', x: 240, y: 470, w: 200, h: 44 },
    ];

    bus.on('canvas-click', this._onClick);
  }

  /**
   * @param {number} dt - Delta time in milliseconds.
   */
  update(dt) {
    const dtSec = dt / 1000;

    for (const p of this.petals) {
      // Drift horizontally with sinusoidal sway
      p.x += p.vx + Math.sin(p.phase + performance.now() * 0.001) * 0.2;
      p.y += p.vy;
      p.phase += 0.01;
      p.rotation += p.dr;

      // Wrap around
      if (p.y < -20) { p.y = 740; p.x = Math.random() * 500; }
      if (p.x < -20) p.x = 520;
      if (p.x > 520) p.x = -20;
    }
  }

  /**
   * Render the menu scene.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    // ── Background gradient ────────────────────────────────────────
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#2D1B69');
    gradient.addColorStop(0.5, '#1a1a2e');
    gradient.addColorStop(1, '#0F0F1A');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // ── Subtle radial glow ─────────────────────────────────────────
    const glow = ctx.createRadialGradient(w / 2, 180, 10, w / 2, 180, 250);
    glow.addColorStop(0, 'rgba(255,107,138,0.08)');
    glow.addColorStop(1, 'rgba(255,107,138,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // ── Animated floating petals ───────────────────────────────────
    for (const p of this.petals) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.alpha;

      // Draw petal shape
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      ctx.restore();
    }

    // ── Title ──────────────────────────────────────────────────────
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Rose glow behind main title
    ctx.shadowColor = '#FF6B8A';
    ctx.shadowBlur = 60;
    ctx.font = `bold 56px 'Segoe UI', system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Bloom Blast', w / 2, 160);

    // Gold glow for subtitle
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 40;
    ctx.font = `bold 36px 'Segoe UI', system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = '#FFD700';
    ctx.fillText('Saga', w / 2, 220);

    ctx.shadowBlur = 0;

    // Subtitle
    ctx.font = `15px 'Segoe UI', system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillText('A Match-3 Adventure', w / 2 + 2, 268);

    // ── Decorative flower icons (static) ──────────────────────────
    const decoFlowers = [
      { type: 'rose', x: 60, y: 340 },
      { type: 'daisy', x: w - 60, y: 340 },
      { type: 'tulip', x: 80, y: 500 },
      { type: 'violet', x: w - 80, y: 500 },
    ];
    for (const f of decoFlowers) {
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.translate(f.x, f.y);
      ctx.scale(0.6, 0.6);
      this._drawFlowerIcon(ctx, f.type);
      ctx.restore();
    }

    // ── Buttons ───────────────────────────────────────────────────
    for (const btn of this.buttons) {
      if (btn.id === 'play') {
        this._drawButton(ctx, btn.x, btn.y, btn.w, btn.h, 'Play', '#FF6B8A');
      } else if (btn.id === 'daily') {
        this._drawButton(ctx, btn.x, btn.y, btn.w, btn.h, 'Daily Challenge', '#6BCB77');
      }
    }

    // ── Version ───────────────────────────────────────────────────
    ctx.font = `12px 'Segoe UI', system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('v1.0', w - 10, h - 10);

    ctx.restore();
  }

  /** @param {Object} result - Unused for menu. */
  exit() {
    bus.off('canvas-click', this._onClick);
  }

  // ── Click Handling ────────────────────────────────────────────────

  /**
   * Handle bus 'canvas-click' events.
   * @private
   * @param {{ x: number, y: number }} point - Canvas-space coordinates.
   */
  _onCanvasClick(point) {
    for (const btn of this.buttons) {
      const halfW = btn.w / 2;
      const halfH = btn.h / 2;
      if (
        point.x >= btn.x - halfW &&
        point.x <= btn.x + halfW &&
        point.y >= btn.y - halfH &&
        point.y <= btn.y + halfH
      ) {
        if (btn.id === 'play') {
          bus.emit('start-game');
        } else if (btn.id === 'daily') {
          bus.emit('daily-challenge');
        }
        break;
      }
    }
  }

  // ── Drawing helpers ───────────────────────────────────────────────

  /**
   * Draw a rounded button.
   * @private
   */
  _drawButton(ctx, cx, cy, w, h, label, color) {
    const rx = cx - w / 2;
    const ry = cy - h / 2;
    const radius = 8; // UX spec: 8px radius

    ctx.save();

    // Shadow
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    // Background — solid fill per UX spec
    ctx.beginPath();
    _roundRect(ctx, rx, ry, w, h, radius);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.shadowBlur = 0;

    // Label
    ctx.font = `bold 18px 'Segoe UI', system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, cx, cy + 1);

    ctx.restore();
  }

  /**
   * Draw a simple flower icon (center-petal style).
   * @private
   */
  _drawFlowerIcon(ctx, type) {
    const img = window.__FLOWER_IMAGES && window.__FLOWER_IMAGES[type];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -24, -24, 48, 48);
      return;
    }
    // Fallback: simple circle
    const color = FLOWER_COLORS[type] || '#FF6B8A';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  /**
   * Generate a random pastel-ish color for petals.
   * @private
   * @returns {string}
   */
  _randomPastel() {
    const colors = [
      '#FFB3C6', '#FFD6A5', '#FDFFB6', '#CAFFBF',
      '#9BF6FF', '#BDB2FF', '#FFC6FF', '#FFCCB3',
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  /**
   * Lighten a hex color by a factor.
   * @private
   */
  _lighten(hex, factor) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${Math.min(255, r + (255 - r) * factor)},${Math.min(255, g + (255 - g) * factor)},${Math.min(255, b + (255 - b) * factor)})`;
  }
}

/**
 * Polyfill for CanvasRenderingContext2D.roundRect.
 */
function _roundRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
