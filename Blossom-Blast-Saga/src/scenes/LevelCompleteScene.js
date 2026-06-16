/**
 * LevelCompleteScene — final results overlay after a level ends.
 *
 * Shows animated star ratings (1-3), the final score, and action buttons.
 * In the won state:
 *   - Stars animate in one-by-one
 *   - "Next Level" button transitions to the next level
 *   - (If on level 30, shows "You Win!" instead)
 * In the lost state:
 *   - "Retry" button replays the current level
 *   - "Menu" button returns to the title
 *
 * Both states emit corresponding events on the EventBus.
 *
 * @module LevelCompleteScene
 */

import { bus } from '../core/EventBus.js';
import { springLevels } from '../data/levels.js';
import { generateEndlessLevel, isEndlessLevel } from '../data/procedural.js';

/** Duration per star entrance animation (ms). */
const STAR_INTERVAL = 400;

/** Delay before buttons appear after stars (ms). */
const BUTTON_DELAY = 1400;

export class LevelCompleteScene {
  constructor() {
    /** @type {Object} State consumed by external renderers. */
    this.state = {
      scene: 'levelComplete',
      stars: 0,
      score: 0,
      won: false,
      level: 1,
      animState: { alpha: 0, scale: 0.5 },
    };

    /** @private */
    this.level = 1;
    this.score = 0;
    this.stars = 0;
    this.won = false;
    this.elapsed = 0;
    this.running = false;

    /** @private Stars that have appeared so far. */
    this.visibleStars = 0;

    /** @private Whether buttons have been shown. */
    this.buttonsVisible = false;

    /** @private Buttons for hit testing. */
    this.buttons = [];

    this._onClick = this._onCanvasClick.bind(this);

    // Button configs — positions are updated in render based on canvas size
    /** @private */
    this.nextBtn = null;
    this.retryBtn = null;
    this.menuBtn = null;
  }

  /**
   * @param {Object} data
   * @param {number} data.level
   * @param {number} data.score
   * @param {number} data.stars
   * @param {boolean} data.won
   */
  enter(data) {
    this.level = (data && data.level) || 1;
    this.score = (data && data.score) || 0;
    this.stars = (data && data.stars) || 0;
    this.won = data && data.won !== undefined ? data.won : true;

    this.elapsed = 0;
    this.visibleStars = 0;
    this.buttonsVisible = false;
    this.running = true;

    this.state.scene = 'levelComplete';
    this.state.level = this.level;
    this.state.score = this.score;
    this.state.stars = this.stars;
    this.state.won = this.won;
    this.state.animState = { alpha: 0, scale: 0.5 };

    bus.on('canvas-click', this._onClick);
  }

  /**
   * @param {number} dt - Delta time in milliseconds.
   */
  update(dt) {
    if (!this.running) return;

    this.elapsed += dt;

    // Animate overall overlay
    const overlayProgress = Math.min(this.elapsed / 300, 1);
    this.state.animState.alpha = overlayProgress;
    this.state.animState.scale = 0.5 + 0.5 * overlayProgress;

    // Animate stars one-by-one (won state only)
    if (this.won) {
      const expectedStars = Math.min(this.stars, 3);
      const newVisible = Math.min(
        expectedStars,
        Math.floor(this.elapsed / STAR_INTERVAL)
      );
      if (newVisible > this.visibleStars) {
        this.visibleStars = newVisible;
        if (this.visibleStars >= 1) {
          bus.emit('play-sound', 'match');
        }
      }
    }

    // Show buttons after stars are done animating
    if (!this.buttonsVisible && this.elapsed >= BUTTON_DELAY) {
      this.buttonsVisible = true;
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const { alpha, scale } = this.state.animState;

    ctx.save();
    ctx.globalAlpha = alpha;

    // ── Dark overlay ────────────────────────────────────────────────
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(0, 0, w, h);

    ctx.translate(w / 2, h / 2 - 50);
    ctx.scale(scale, scale);

    // ── Title ───────────────────────────────────────────────────────
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (this.won) {
      ctx.shadowColor = '#FFD700';
      ctx.shadowBlur = 16;
      ctx.font = 'bold 42px Arial, sans-serif';
      ctx.fillStyle = '#FFD700';
      ctx.fillText('Level Complete!', 0, -100);
    } else {
      ctx.shadowColor = '#FF6B6B';
      ctx.shadowBlur = 12;
      ctx.font = 'bold 38px Arial, sans-serif';
      ctx.fillStyle = '#FF6B6B';
      ctx.fillText('Out of Moves', 0, -100);
    }

    ctx.shadowBlur = 0;

    // ── Score ───────────────────────────────────────────────────────
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${this.score.toLocaleString()} pts`, 0, -45);

    // ── Stars (won only, animated) ──────────────────────────────────
    if (this.won) {
      const starSize = 36;
      const spacing = 14;
      const totalW = 3 * starSize + 2 * spacing;
      const startX = -totalW / 2 + starSize / 2;

      for (let i = 0; i < 3; i++) {
        const sx = startX + i * (starSize + spacing);
        const sy = 10;
        const filled = i < this.visibleStars;

        ctx.save();
        ctx.translate(sx, sy);

        // Entrance bounce for each star
        if (filled) {
          const starAge = this.elapsed - i * STAR_INTERVAL;
          const starScale = Math.min(starAge / 200, 1);
          const bounce = 1 + (1 - starScale) * 0.3 * (1 - starScale);
          ctx.scale(bounce, bounce);
        }

        this._drawStar(ctx, starSize, filled);
        ctx.restore();
      }
    }

    // ── Buttons ─────────────────────────────────────────────────────
    if (this.buttonsVisible) {
      ctx.shadowBlur = 0;
      const btnW = 170;
      const btnH = 50;
      const btnY = 90;

      if (this.won) {
        // Endless mode or daily challenge → generate next endless level
        if (this.level === 0 || this.level >= 120) {
          const nextId = this.level === 0 ? 121 : this.level + 1;
          this.nextBtn = { x: 0, y: btnY, w: btnW, h: btnH, id: 'next-endless', label: 'Continue' };
          this._drawButton(ctx, 0, btnY, btnW, btnH, 'Continue', '#4CAF50');
        } else {
          const nextLevelId = this.level < springLevels.length ? this.level + 1 : null;
          if (nextLevelId) {
            this.nextBtn = { x: 0, y: btnY, w: btnW, h: btnH, id: 'next', label: 'Next Level' };
            this._drawButton(ctx, 0, btnY, btnW, btnH, 'Next Level', '#FF6B8A');
          } else {
            // Final world level — show "You Win!" + generate endless
            ctx.font = '20px Arial, sans-serif';
            ctx.fillStyle = '#FFD700';
            ctx.fillText('You completed all worlds!', 0, btnY - 30);
            this.nextBtn = { x: 0, y: btnY + 10, w: btnW, h: btnH, id: 'next-endless', label: 'Endless Mode' };
            this._drawButton(ctx, 0, btnY + 10, btnW, btnH, 'Endless Mode', '#4CAF50');
          }
        }
      } else {
        this.retryBtn = { x: -95, y: btnY, w: btnW, h: btnH, id: 'retry', label: 'Retry' };
        this.menuBtn = { x: 95, y: btnY, w: btnW, h: btnH, id: 'menu', label: 'Menu' };
        this._drawButton(ctx, -95, btnY, btnW, btnH, 'Retry', '#FF6B6B');
        this._drawButton(ctx, 95, btnY, btnW, btnH, 'Menu', '#555555');
      }
    }

    ctx.restore();
  }

  /** Cleanup on scene exit. */
  exit() {
    bus.off('canvas-click', this._onClick);
    this.running = false;
    this.buttons = [];
  }

  // ── Click Handling ─────────────────────────────────────────────────

  /**
   * Handle canvas-click events for button hit testing.
   * @private
   */
  _onCanvasClick(point) {
    if (!this.buttonsVisible) return;

    const candidates = this.won
      ? [this.nextBtn]
      : [this.retryBtn, this.menuBtn];

    for (const btn of candidates) {
      if (!btn) continue;
      // Use actual canvas dimensions from the renderer's canvas
      const canvas = document.querySelector('canvas');
      const canvasW = canvas ? canvas.width : 480;
      const canvasH = canvas ? canvas.height : 720;
      // Buttons drawn at translate(w/2, h/2 - 50)
      const tx = point.x - canvasW / 2;
      const ty = point.y - (canvasH / 2 - 50);
      // Undo entrance scale animation
      const s = this.state.animState.scale || 1;
      const ltx = tx / s;
      const lty = ty / s;

      if (
        ltx >= btn.x - btn.w / 2 &&
        ltx <= btn.x + btn.w / 2 &&
        lty >= btn.y - btn.h / 2 &&
        lty <= btn.y + btn.h / 2
      ) {
        this._handleButton(btn.id);
        break;
      }
    }
  }

  /**
   * Process button actions.
   * @private
   * @param {string} id
   */
  _handleButton(id) {
    switch (id) {
      case 'next': {
        const nextId = this.level + 1;
        const nextLevel = springLevels.find(l => l.id === nextId);
        if (nextLevel) {
          bus.emit('start-level', nextLevel);
        }
        break;
      }
      case 'next-endless': {
        const nextId = this.level <= 0 ? 121 : this.level + 1;
        const level = generateEndlessLevel(nextId);
        bus.emit('start-level', level);
        break;
      }
      case 'retry': {
        if (this.level === 0 || this.level >= 121) {
          // Daily or endless: generate fresh level on retry
          const level = this.level === 0
            ? generateDailyChallenge()
            : generateEndlessLevel(this.level);
          bus.emit('start-level', level);
        } else {
          const currentLevel = springLevels.find(l => l.id === this.level);
          if (currentLevel) {
            bus.emit('start-level', currentLevel);
          }
        }
        break;
      }
      case 'menu': {
        bus.emit('go-to-menu');
        break;
      }
    }
  }

  // ── Drawing Helpers ─────────────────────────────────────────────────

  /**
   * Draw a 5-point star, filled or empty.
   * @private
   */
  _drawStar(ctx, size, filled) {
    const spikes = 5;
    const outerR = size / 2;
    const innerR = outerR * 0.4;

    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const radius = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    if (filled) {
      ctx.fillStyle = '#FFD700';
      ctx.shadowColor = '#FFD700';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.strokeStyle = '#C8A020';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  /**
   * Draw a button with rounded corners and gradient fill.
   * @private
   */
  _drawButton(ctx, cx, cy, w, h, label, color) {
    const rx = cx - w / 2;
    const ry = cy - h / 2;
    const radius = h / 3;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    ctx.beginPath();
    ctx.roundRect(rx, ry, w, h, radius);
    const grad = ctx.createLinearGradient(rx, ry, rx, ry + h);
    grad.addColorStop(0, this._lighten(color, 0.2));
    grad.addColorStop(1, color);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, cx, cy + 1);
    ctx.restore();
  }

  /** @private */
  _lighten(hex, factor) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${Math.min(255, r + (255 - r) * factor)},${Math.min(255, g + (255 - g) * factor)},${Math.min(255, b + (255 - b) * factor)})`;
  }
}
