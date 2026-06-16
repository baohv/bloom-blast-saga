/**
 * UI overlay renderer: score display, bloom meter, move counter,
 * star ratings, buttons, and level intro screens.
 */

import { BLOOM_CAPACITY, STAR_THRESHOLDS } from '../config.js';

const FONT = "'Segoe UI', system-ui, -apple-system, sans-serif";
const BRAND_PRIMARY = '#FF6B8A';
const BRAND_ACCENT = '#6BCB77';
const STAR_GOLD = '#FFD700';
const ERROR_RED = '#F44336';

class UIRenderer {
  constructor() {
    this.canvasWidth = 480;
    this.canvasHeight = 720;

    // Intro animation state
    this.introAlpha = 0;
    this.introScale = 0.5;
    this.introVisible = false;
    this.introCallback = null;
  }

  /**
   * Set canvas dimensions for layout calculations.
   * @param {number} w
   * @param {number} h
   */
  setCanvasSize(w, h) {
    this.canvasWidth = w;
    this.canvasHeight = h;
  }

  /**
   * Draw the current score at the top center of the screen.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} score
   */
  renderScore(ctx, score) {
    ctx.save();

    const text = score.toLocaleString();
    const fontSize = 36;
    ctx.font = `bold ${fontSize}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // Shadow for depth
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(text, this.canvasWidth / 2, 12);

    // Subtitle — per UX: "SCORE" label below
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.shadowBlur = 0;
    ctx.fillText('SCORE', this.canvasWidth / 2, 52);

    ctx.restore();
  }

  /**
   * Draw the Bloom meter (horizontal bar at top right).
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} fill - Current fill amount
   * @param {number} [capacity=BLOOM_CAPACITY] - Max fill capacity
   */
  renderBloomMeter(ctx, fill, capacity = BLOOM_CAPACITY) {
    ctx.save();

    const barWidth = 120;
    const barHeight = 14;
    const x = this.canvasWidth - barWidth - 16;
    const y = 14;
    const ratio = Math.min(fill / capacity, 1);
    const radius = barHeight / 2;

    // Label — per UX: "BLOOM" label right-aligned
    ctx.font = `10px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText('BLOOM', x - 6, y + barHeight / 2);

    // Background track
    ctx.beginPath();
    _roundRect(ctx, x, y, barWidth, barHeight, radius);
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Fill — per UX: gradient from brand.primary to brand.secondary
    if (ratio > 0) {
      const fillWidth = Math.max(4, (barWidth - 4) * ratio);
      ctx.beginPath();
      _roundRect(ctx, x + 2, y + 2, fillWidth, barHeight - 4, radius - 1);
      const gradient = ctx.createLinearGradient(x, y, x + barWidth, y);
      gradient.addColorStop(0, BRAND_PRIMARY);
      gradient.addColorStop(1, '#FFD93D');
      ctx.fillStyle = gradient;

      // Glow when nearly full (per UX: glowWhenFull: true)
      if (ratio > 0.8) {
        ctx.shadowColor = '#FFD93D';
        ctx.shadowBlur = 12;
      }
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Draw the remaining move count at top left.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} remaining - Moves remaining
   */
  renderMoves(ctx, remaining) {
    ctx.save();

    const x = 16;
    const y = 14;

    ctx.font = `bold 24px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1;
    ctx.fillStyle = remaining <= 3 ? '#FF6B6B' : '#FFFFFF';
    ctx.fillText(`${remaining}`, x, y);

    ctx.font = `10px ${FONT}`;
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.shadowBlur = 0;
    ctx.fillText('MOVES', x, y + 28);

    ctx.restore();
  }

  /**
   * Draw the current level number in the bottom-left of the HUD.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} level
   */
  renderLevelNumber(ctx, level) {
    ctx.save();
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    const label = level === 0 ? 'Daily' : `Level ${level}`;
    ctx.fillText(label, 16, this.canvasHeight - 12);
    ctx.restore();
  }

  /**
   * Draw the power-up indicator pill next to the bloom meter.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} powerUp - { type, count } or null
   */
  renderPowerUp(ctx, powerUp) {
    if (!powerUp || powerUp.count <= 0) return;
    ctx.save();

    const x = this.canvasWidth - 16;
    const y = 40;
    const size = 24;

    // Background pill
    ctx.beginPath();
    _roundRect(ctx, x - 76, y - 2, 76, size + 4, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fill();

    // Icon
    ctx.font = `16px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const icon = powerUp.type === 'watering_can' ? '💧' : '🌻';
    ctx.fillText(icon, x - 8, y + size / 2);

    // Label
    ctx.font = `10px ${FONT}`;
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.textAlign = 'right';
    const label = powerUp.type === 'watering_can' ? 'Water' : 'Boost';
    ctx.fillText(label, x - 20, y + size / 2);

    ctx.restore();
  }

  /**
   * Draw star rating display (filled vs empty stars).
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} stars - Number of filled stars (0-3)
   * @param {number} [max=3] - Maximum stars
   */
  renderStars(ctx, stars, max = 3) {
    ctx.save();

    const size = 24;
    const spacing = 8;
    const totalWidth = max * size + (max - 1) * spacing;
    const startX = (this.canvasWidth - totalWidth) / 2;

    for (let i = 0; i < max; i++) {
      const sx = startX + i * (size + spacing);
      const sy = 70;
      const filled = i < stars;

      this._drawStarIcon(ctx, sx, sy, size, filled);
    }

    ctx.restore();
  }

  /**
   * Draw a single star icon.
   */
  _drawStarIcon(ctx, x, y, size, filled) {
    ctx.save();
    ctx.translate(x + size / 2, y + size / 2);

    // 5-point star path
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
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.strokeStyle = '#C8A020';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Draw a rounded rectangle button with text.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x - Center x
   * @param {number} y - Center y
   * @param {number} w - Width
   * @param {number} h - Height
   * @param {string} label - Button text
   * @param {string} [color='#FF6B8A'] - Background color
   * @param {boolean} [pressed=false] - Whether button is pressed
   * @param {Function} [onClick] - Click handler (not drawn, just visual)
   * @returns {{x:number, y:number, w:number, h:number}} - Bounds for hit testing
   */
  renderButton(ctx, x, y, w, h, label, color = BRAND_PRIMARY, pressed = false) {
    ctx.save();

    const rx = x - w / 2;
    const ry = y - h / 2;
    const radius = 8; // DESIGN.md: rounded.button = 8px

    // Shadow
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    // Background — solid fill per UX (not gradient)
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(rx, ry, w, h, radius) : _roundRect(ctx, rx, ry, w, h, radius);
    ctx.fillStyle = pressed ? this._darken(color, 0.2) : color;
    ctx.fill();

    // Text — per UX: white, bold, 16px
    ctx.shadowBlur = 0;
    ctx.font = `bold 16px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, x, y + (pressed ? 1 : 0));

    ctx.restore();

    return { x: rx, y: ry, w, h };
  }

  /**
   * Render the level intro overlay with animation.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} levelNum
   * @param {string} objective - e.g. "Reach 5000 points"
   * @param {number} dt - Delta time in seconds
   */
  renderLevelIntro(ctx, levelNum, objective, dt) {
    if (!this.introVisible) return;

    // Animate in
    if (this.introAlpha < 1) {
      this.introAlpha = Math.min(this.introAlpha + dt * 2, 1);
      this.introScale = Math.min(this.introScale + dt * 1.5, 1);
    }

    // Dark overlay background
    ctx.save();
    ctx.globalAlpha = this.introAlpha * 0.6;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = this.introAlpha;
    ctx.translate(this.canvasWidth / 2, this.canvasHeight / 2 - 30);
    ctx.scale(this.introScale, this.introScale);

    // Level title — per UX: golden, glow shadow
    ctx.font = `bold 48px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = STAR_GOLD;
    ctx.shadowBlur = 20;
    ctx.fillStyle = STAR_GOLD;
    ctx.fillText(`Level ${levelNum}`, 0, -20);

    // Objective
    ctx.font = `20px ${FONT}`;
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.shadowBlur = 4;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.fillText(objective, 0, 40);

    // Tap to start hint
    ctx.font = `16px ${FONT}`;
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.shadowBlur = 0;
    this._pulseText(ctx, dt, 'Tap to start', 0, 90);

    ctx.restore();
  }

  /**
   * Show the level intro overlay.
   * @param {number} levelNum
   * @param {string} objective
   * @param {Function} [onComplete] - Called when the intro finishes (user taps)
   */
  showLevelIntro(levelNum, objective, onComplete = null) {
    this.introAlpha = 0;
    this.introScale = 0.5;
    this.introVisible = true;
    this.introCallback = onComplete;
  }

  /**
   * Hide the level intro (called when user taps).
   */
  hideLevelIntro() {
    if (!this.introVisible) return;
    this.introVisible = false;
    if (this.introCallback) {
      this.introCallback();
      this.introCallback = null;
    }
  }

  /**
   * Check if the intro is currently showing.
   * @returns {boolean}
   */
  get isIntroVisible() {
    return this.introVisible;
  }

  /**
   * Render level complete overlay.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} stars - Stars earned (0-3)
   * @param {number} score - Final score
   * @param {number} dt - Delta time in seconds
   * @param {Object} [state] - Animation state
   */
  renderLevelComplete(ctx, stars, score, dt, state = {}) {
    const { alpha = 1, scale = 1 } = state;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Semi-transparent overlay
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

    ctx.translate(this.canvasWidth / 2, this.canvasHeight / 2 - 40);
    ctx.scale(scale, scale);

    // "Level Complete!" title — per UX: golden glow
    ctx.font = `bold 42px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = STAR_GOLD;
    ctx.shadowBlur = 20;
    ctx.fillStyle = STAR_GOLD;
    ctx.fillText('Level Complete!', 0, -80);

    // Score — per UX: white, large
    ctx.font = `bold 28px ${FONT}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.fillText(`${score.toLocaleString()} pts`, 0, -20);

    // Stars
    this.renderStars(ctx, stars);

    // "Next Level" button — per UX: 44px height, rounded 8px
    ctx.shadowBlur = 0;
    this.renderButton(ctx, 0, 55, 180, 44, 'Next Level', BRAND_PRIMARY);

    ctx.restore();
  }

  /**
   * Render level fail overlay.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} score
   * @param {number} dt
   * @param {Object} [state]
   */
  renderLevelFail(ctx, score, dt, state = {}) {
    const { alpha = 1, scale = 1 } = state;

    ctx.save();
    ctx.globalAlpha = alpha;

    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

    ctx.translate(this.canvasWidth / 2, this.canvasHeight / 2 - 40);
    ctx.scale(scale, scale);

    // Per UX: "Out of Moves" error-red title
    ctx.font = `bold 42px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = ERROR_RED;
    ctx.shadowBlur = 16;
    ctx.fillStyle = ERROR_RED;
    ctx.fillText('Out of Moves', 0, -80);

    ctx.font = `bold 24px ${FONT}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.fillText(`Score: ${score.toLocaleString()}`, 0, -20);

    // Per UX: Retry = error color, Menu = neutral
    ctx.shadowBlur = 0;
    this.renderButton(ctx, -50, 55, 140, 44, 'Retry', ERROR_RED);
    this.renderButton(ctx, 130, 55, 140, 44, 'Menu', '#555555');

    ctx.restore();
  }

  /**
   * Draw a pulsing text (opacity oscillates).
   */
  _pulseText(ctx, dt, text, x, y) {
    const pulse = 0.5 + Math.sin(Date.now() * 0.004) * 0.3;
    ctx.globalAlpha = pulse + 0.2;
    ctx.fillText(text, x, y);
  }

  /**
   * Lighten a hex color by a factor.
   * @param {string} hex - 6-digit hex color
   * @param {number} factor - 0-1 how much to lighten
   * @returns {string}
   */
  _lighten(hex, factor) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const lr = Math.min(255, Math.floor(r + (255 - r) * factor));
    const lg = Math.min(255, Math.floor(g + (255 - g) * factor));
    const lb = Math.min(255, Math.floor(b + (255 - b) * factor));
    return `rgb(${lr},${lg},${lb})`;
  }

  /**
   * Darken a hex color by a factor.
   * @param {string} hex - 6-digit hex color
   * @param {number} factor - 0-1 how much to darken
   * @returns {string}
   */
  _darken(hex, factor) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const dr = Math.max(0, Math.floor(r * (1 - factor)));
    const dg = Math.max(0, Math.floor(g * (1 - factor)));
    const db = Math.max(0, Math.floor(b * (1 - factor)));
    return `rgb(${dr},${dg},${db})`;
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

export default UIRenderer;
