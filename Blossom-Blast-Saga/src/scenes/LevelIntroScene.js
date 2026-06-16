/**
 * LevelIntroScene — brief overlay shown at the start of each level.
 *
 * Displays "Level N" and the objective for 2 seconds, then auto-transitions
 * by emitting `'intro-complete'` on the EventBus.
 *
 * @module LevelIntroScene
 */

import { bus } from '../core/EventBus.js';

/** Duration the intro is visible before auto-transition (ms). */
const INTRO_DURATION = 2000;

export class LevelIntroScene {
  constructor() {
    /** @type {Object} State object consumed by external renderers. */
    this.state = {
      scene: 'levelIntro',
      level: 1,
      objective: '',
    };

    /** @private */
    this.level = 1;
    this.objective = '';
    this.elapsed = 0;
    this.running = false;
  }

  /**
   * Enter the scene.
   * @param {Object} [data] - Level data { level, objective }.
   */
  enter(data) {
    this.level = (data && data.level) || 1;
    this.objective = (data && data.objective) || '';
    this.season = (data && data.season) || 'spring';
    this.elapsed = 0;
    this.running = true;

    this.state = {
      scene: 'levelIntro',
      level: this.level,
      objective: this.objective,
      season: this.season,
    };
  }

  /**
   * @param {number} dt - Delta time in milliseconds.
   */
  update(dt) {
    if (!this.running) return;

    this.elapsed += dt;

    if (this.elapsed >= INTRO_DURATION) {
      this.running = false;
      bus.emit('intro-complete');
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    // ── Dark overlay ──────────────────────────────────────────────────
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // ── Level title ───────────────────────────────────────────────────
    const progress = Math.min(this.elapsed / 600, 1);
    const alpha = Math.min(this.elapsed / 300, 1);
    const scale = 0.5 + 0.5 * progress;

    ctx.save();
    ctx.translate(w / 2, h / 2 - 30);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Season color
    const seasonColors = { spring: '#6BCB77', summer: '#FFD93D', autumn: '#FF8C42', winter: '#72DDF7' };
    const seasonColor = seasonColors[this.season] || '#FFD700';
    const seasonNames = { spring: '🌸 Spring', summer: '☀️ Summer', autumn: '🍂 Autumn', winter: '❄️ Winter' };
    const seasonLabel = seasonNames[this.season] || 'Spring';

    ctx.shadowColor = seasonColor;
    ctx.shadowBlur = 10;
    ctx.font = `16px 'Segoe UI', system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = seasonColor;
    ctx.fillText(seasonLabel, 0, -65);

    // Level title glow
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 20;
    ctx.font = `bold 48px 'Segoe UI', system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = '#FFD700';
    ctx.fillText(`Level ${this.level}`, 0, -20);

    ctx.shadowBlur = 0;

    // Objective
    ctx.font = `20px 'Segoe UI', system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillText(this.objective, 0, 40);

    // Season accent line
    ctx.fillStyle = seasonColor;
    ctx.globalAlpha = alpha * 0.3;
    ctx.fillRect(-60, -48, 120, 2);

    // Hint text
    ctx.globalAlpha = alpha;
    ctx.font = `14px 'Segoe UI', system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.003);
    ctx.globalAlpha = alpha * (0.3 + 0.4 * pulse);
    ctx.fillText('Get ready...', 0, 90);

    ctx.restore();
  }

  /** Cleanup when leaving the scene. */
  exit() {
    this.running = false;
    this.elapsed = 0;
  }
}
