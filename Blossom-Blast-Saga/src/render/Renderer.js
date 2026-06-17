/**
 * Master renderer that coordinates all sub-renderers per frame.
 * Clears the canvas, draws the seasonal background gradient,
 * then delegates to BoardRenderer, ParticleSystem, and UIRenderer
 * based on the current game scene.
 */

import BoardRenderer from './BoardRenderer.js';
import UIRenderer from './UIRenderer.js';
import { particles } from './ParticleSystem.js';

/** Seasonal background gradients */
const SEASON_GRADIENTS = {
  spring: {
    top: '#87CEEB',
    bottom: '#E8F5E9'
  },
  summer: {
    top: '#4A90D9',
    bottom: '#FFE0B2'
  },
  autumn: {
    top: '#FF8C42',
    bottom: '#FFF3E0'
  },
  winter: {
    top: '#B0BEC5',
    bottom: '#ECEFF1'
  }
};

class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // Sub-renderers
    this.boardRenderer = new BoardRenderer(this.ctx, null);
    this.uiRenderer = new UIRenderer();

    // State
    this.currentScene = 'menu';
    this.season = 'spring';
    this.theme = SEASON_GRADIENTS.spring;

    // Canvas dimensions
    this.width = canvas.width;
    this.height = canvas.height;
  }

  /**
   * Resize handling — update cached dimensions and propagate to sub-renderers.
   * @param {number} w
   * @param {number} h
   */
  setSize(w, h) {
    this.width = w;
    this.height = h;
    this.boardRenderer.setCanvasWidth(w);
    this.uiRenderer.setCanvasSize(w, h);
  }

  /**
   * Set the current season, which changes the background gradient.
   * @param {string} season - 'spring' | 'summer' | 'autumn' | 'winter'
   */
  setSeason(season) {
    if (SEASON_GRADIENTS[season]) {
      this.season = season;
      this.theme = SEASON_GRADIENTS[season];
    }
  }

  /**
   * Set the game board reference for the BoardRenderer.
   * @param {Object} board
   */
  setBoard(board) {
    this.boardRenderer.setBoard(board);
  }

  /**
   * Access the UIRenderer for UI-specific operations.
   * @returns {UIRenderer}
   */
  get ui() {
    return this.uiRenderer;
  }

  /**
   * Access the BoardRenderer.
   * @returns {BoardRenderer}
   */
  get board() {
    return this.boardRenderer;
  }

  /**
   * Main render call — invoked every frame.
   * @param {Object} gameState - Full game state object
   * @param {number} dt - Delta time in seconds since last frame
   */
  render(gameState, dt) {
    const ctx = this.ctx;

    // 1. Clear the entire canvas
    ctx.clearRect(0, 0, this.width, this.height);

    // 2. Draw background for the current scene
    this._drawBackground(ctx, gameState.scene || this.currentScene);

    // 3. Delegate to scene-specific rendering
    const scene = gameState.scene || this.currentScene;
    this.currentScene = scene;

    switch (scene) {
      case 'menu':
        this._renderMenuScene(ctx, gameState, dt);
        break;

      case 'levelIntro':
        this._renderGameplayScene(ctx, gameState, dt);
        this.uiRenderer.renderLevelIntro(ctx, gameState.level, gameState.objective, dt);
        break;

      case 'gameplay':
        this._renderGameplayScene(ctx, gameState, dt);
        break;

      case 'levelComplete':
      case 'levelFail':
        // Draw the base gameplay board underneath; scene handles its own overlay
        this._renderGameplayScene(ctx, gameState, dt);
        break;

      default:
        this._renderGameplayScene(ctx, gameState, dt);
    }

    // 4. Render particles on top (unless menu)
    // NOTE: particles.update() is handled by GameplayScene.update() — only render here.
    if (scene !== 'menu') {
      particles.render(ctx);
    }
  }

  // ─── Scene-Specific Rendering ────────────────────────────────────

  /**
   * Draw the seasonal sky gradient background.
   */
  _drawBackground(ctx, scene) {
    // Menu gets a special dark gradient
    if (scene === 'menu') {
      const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
      gradient.addColorStop(0, '#2D1B69');
      gradient.addColorStop(0.5, '#1a1a2e');
      gradient.addColorStop(1, '#0F0F1A');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, this.width, this.height);
      return;
    }

    // Seasonal gradient for gameplay scenes
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, this.theme.top);
    gradient.addColorStop(0.6, this.theme.bottom);
    gradient.addColorStop(1, '#1a1a2e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw subtle decorative elements: clouds/dots
    this._drawSeasonalDecor(ctx);
  }

  /**
   * Draw subtle season-themed background decorations.
   */
  _drawSeasonalDecor(ctx) {
    ctx.save();

    // Cache timestamp once for all seasonal animations (avoids 8+ _now calls)
    const _now = Date.now();

    switch (this.season) {
      case 'spring':
        // Cherry blossom petals floating down
        ctx.fillStyle = 'rgba(255,180,210,0.25)';
        for (let i = 0; i < 15; i++) {
          const t = _now * 0.0003 + i * 2.1;
          const sx = ((i * 137 + 50 + Math.sin(t) * 30) % this.width);
          const sy = ((i * 89 + 20 + t * 20) % 200);
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(t + i);
          ctx.beginPath();
          ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;

      case 'summer':
        // Sun glow + heat shimmer (animated)
        const sunY = 40 + Math.sin(_now * 0.001) * 5;
        const gradient = ctx.createRadialGradient(this.width * 0.85, sunY, 0, this.width * 0.85, sunY, 140);
        gradient.addColorStop(0, 'rgba(255,220,80,0.3)');
        gradient.addColorStop(0.4, 'rgba(255,200,50,0.15)');
        gradient.addColorStop(1, 'rgba(255,200,50,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(this.width * 0.85 - 140, sunY - 140, 280, 280);
        // Small sun rays
        ctx.strokeStyle = 'rgba(255,220,80,0.08)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * Math.PI * 2 + _now * 0.0002;
          ctx.beginPath();
          ctx.moveTo(this.width * 0.85 + Math.cos(a) * 30, sunY + Math.sin(a) * 30);
          ctx.lineTo(this.width * 0.85 + Math.cos(a) * 60, sunY + Math.sin(a) * 60);
          ctx.stroke();
        }
        break;

      case 'autumn':
        // Drifting leaves (animated)
        ctx.fillStyle = 'rgba(255,160,60,0.2)';
        for (let i = 0; i < 12; i++) {
          const t = _now * 0.0004 + i * 1.7;
          const lx = ((i * 173 + 30 + Math.sin(t * 0.7) * 40) % this.width);
          const ly = ((i * 61 + 10 + t * 15) % 200);
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(t * 0.5);
          ctx.beginPath();
          ctx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;

      case 'winter':
        // Snowflakes falling (animated)
        for (let i = 0; i < 20; i++) {
          const t = _now * 0.0005 + i * 3.1;
          const sx = ((i * 97 + 15 + Math.sin(t) * 20) % this.width);
          const sy = ((i * 53 + 5 + t * 25) % 250);
          ctx.beginPath();
          ctx.arc(sx, sy, 1.5 + Math.sin(t + i) * 0.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(200,230,255,' + (0.2 + Math.sin(t * 2) * 0.1) + ')'
          ctx.fill();
        }
        break;
    }

    ctx.restore();
  }

  /**
   * Render the main menu scene.
   */
  _renderMenuScene(ctx, gameState, dt) {
    ctx.save();

    // Title
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Subtitle glow
    ctx.shadowColor = '#FF6B8A';
    ctx.shadowBlur = 30;

    // Main title
    ctx.font = 'bold 48px Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Blossom', this.width / 2, 140);

    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 20;
    ctx.font = 'bold 36px Arial, sans-serif';
    ctx.fillStyle = '#FFD700';
    ctx.fillText('Blast Saga', this.width / 2, 190);

    ctx.shadowBlur = 0;

    // Decorative flowers
    this._drawMenuFlowers(ctx);

    // Buttons
    if (gameState.buttons) {
      for (const btn of gameState.buttons) {
        this.uiRenderer.renderButton(
          ctx,
          btn.x, btn.y, btn.w, btn.h,
          btn.label, btn.color, btn.pressed
        );
      }
    }

    // Version text
    ctx.font = '12px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'right';
    ctx.fillText('v1.0', this.width - 10, this.height - 10);

    ctx.restore();
  }

  /**
   * Draw decorative flowers on the menu screen.
   */
  _drawMenuFlowers(ctx) {
    const flowers = [
      { type: 'rose', x: 60, y: 280 },
      { type: 'daisy', x: this.width - 60, y: 300 },
      { type: 'tulip', x: 80, y: 400 },
      { type: 'violet', x: this.width - 80, y: 420 },
      { type: 'orchid', x: 100, y: 500 },
      { type: 'lily', x: this.width - 100, y: 520 }
    ];

    for (const f of flowers) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(0.7, 0.7);
      ctx.globalAlpha = 0.4;
      // Use dummy tile with just the type
      this.boardRenderer.drawTile(ctx, { type: f.type }, 0, 0, 1, 1, false, false);
      ctx.restore();
    }
  }

  /**
   * Render the level intro scene (overlay on top of gameplay).
   */
  _renderLevelIntroScene(ctx, gameState, dt) {
    // Draw gameplay in background
    this._renderGameplayScene(ctx, gameState, dt);

    // Draw intro overlay on top
    this.uiRenderer.renderLevelIntro(
      ctx,
      gameState.level || 1,
      gameState.objective || '',
      dt
    );
  }

  /**
   * Render the main gameplay scene.
   */
  _renderGameplayScene(ctx, gameState, dt) {
    // Board
    this.boardRenderer.render();

    // Bloom overlay
    this.boardRenderer.renderBloomOverlay(ctx, dt);

    // UI
    if (gameState.score !== undefined) {
      this.uiRenderer.renderScore(ctx, gameState.score);
    }
    if (gameState.bloomFill !== undefined) {
      this.uiRenderer.renderBloomMeter(ctx, gameState.bloomFill, gameState.bloomCapacity);
    }
    if (gameState.level !== undefined) {
      this.uiRenderer.renderLevelNumber(ctx, gameState.level);
    }
    if (gameState.movesRemaining !== undefined) {
      this.uiRenderer.renderMoves(ctx, gameState.movesRemaining);
    }
    if (gameState.stars !== undefined) {
      this.uiRenderer.renderStars(ctx, gameState.stars);
    }
    if (gameState.powerUp) {
      this.uiRenderer.renderPowerUp(ctx, gameState.powerUp);
    }
  }

  /**
   * Render the level complete overlay.
   */
  _renderLevelCompleteScene(ctx, gameState, dt) {
    // Show gameplay underneath
    this._renderGameplayScene(ctx, gameState, dt);

    // Overlay
    this.uiRenderer.renderLevelComplete(
      ctx,
      gameState.stars || 0,
      gameState.score || 0,
      dt,
      gameState.animState || {}
    );
  }

  /**
   * Render the level fail overlay.
   */
  _renderLevelFailScene(ctx, gameState, dt) {
    this._renderGameplayScene(ctx, gameState, dt);

    this.uiRenderer.renderLevelFail(
      ctx,
      gameState.score || 0,
      dt,
      gameState.animState || {}
    );
  }
}

export default Renderer;
