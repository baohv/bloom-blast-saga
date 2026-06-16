/**
 * Renders the 7x9 game board: tiles, grid lines, selection highlights,
 * path preview, and bloom effects.
 */

import { BOARD_COLS, BOARD_ROWS, FLOWER_COLORS, TILE_SIZE, GRID_OFFSET_Y } from '../config.js';

/**
 * Shared flower image cache — also accessible from other modules via window.__FLOWER_IMAGES.
 */
const FLOWER_TYPES = ['rose', 'tulip', 'daisy', 'lily', 'orchid', 'violet'];
const FLOWER_IMAGES = {};
for (const type of FLOWER_TYPES) {
  const img = new Image();
  img.src = `./assets/images/${type}.svg`;
  FLOWER_IMAGES[type] = img;
}
window.__FLOWER_IMAGES = FLOWER_IMAGES;

/**
 * Polyfill for CanvasRenderingContext2D.roundRect (Safari <15.4, Firefox <112).
 * Falls back gracefully when native roundRect is unavailable.
 */
function _roundRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  r = Math.min(r, w / 2, h / 2);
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

/**
 * Compute the horizontal offset to center the board on the canvas.
 * @param {number} canvasWidth
 * @returns {number}
 */
function calcGridOffsetX(canvasWidth) {
  return Math.floor((canvasWidth - BOARD_COLS * TILE_SIZE) / 2);
}

class BoardRenderer {
  /**
   * @param {CanvasRenderingContext2D} ctx - The 2D rendering context
   * @param {Object} board - The game board model (expected in constructor or set later)
   */
  constructor(ctx, board) {
    this.ctx = ctx;
    this.board = board;
    this.canvasWidth = 480; // default, updated each frame
    this.offsetX = calcGridOffsetX(this.canvasWidth);
    this.offsetY = GRID_OFFSET_Y;

    // Bloom overlay state
    this.bloomAlpha = 0;
    this.bloomColor = '#FFD700';
    this.bloomParticles = [];
  }

  /**
   * Set the board reference (used when board is not available at construction time).
   * @param {Object} board
   */
  setBoard(board) {
    this.board = board;
  }

  /**
   * Update canvas width and recompute offsets.
   * @param {number} width
   */
  setCanvasWidth(width) {
    this.canvasWidth = width;
    this.offsetX = calcGridOffsetX(width);
  }

  /**
   * Main render loop — draws the entire board state.
   */
  render() {
    const ctx = this.ctx;
    if (!this.board || !this.board.grid) return;

    const grid = this.board.grid;

    // Draw grid background
    this._drawGridBackground(ctx);

    // Draw each tile
    for (let row = 0; row < BOARD_ROWS; row++) {
      for (let col = 0; col < BOARD_COLS; col++) {
        const tile = grid[row][col];
        if (!tile) continue;

        const x = this.offsetX + col * TILE_SIZE + TILE_SIZE / 2;
        const y = this.offsetY + row * TILE_SIZE + TILE_SIZE / 2;

        // Determine effective visual values (support animation via tile props)
        const scale = tile.scale !== undefined ? tile.scale : 1;
        const alpha = tile.alpha !== undefined ? tile.alpha : 1;
        const selected = tile.selected || false;
        const matched = tile.matched || false;

        this.drawTile(ctx, tile, x, y, scale, alpha, selected, matched);

        // Draw special indicators on top of the tile
        if (tile.special === 'seed') {
          this._drawSeedIndicator(ctx, x, y);
        }
        if (tile.special === 'frozen') {
          this._drawFrozenBorder(ctx, x, y);
        }
      }
    }

    // Draw selection path overlay (if dragging)
    if (this.board.currentPath && this.board.currentPath.length > 0) {
      this.renderPreviewPath(this.board.currentPath);
    }
  }

  /**
   * Draw the background grid cells with subtle styling.
   */
  _drawGridBackground(ctx) {
    const cellSize = TILE_SIZE;
    const pad = 2;

    for (let row = 0; row < BOARD_ROWS; row++) {
      for (let col = 0; col < BOARD_COLS; col++) {
        const x = this.offsetX + col * cellSize + pad / 2;
        const y = this.offsetY + row * cellSize + pad / 2;

        // Alternate subtle cell background
        const shade = (row + col) % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.08)';
        ctx.fillStyle = shade;
        ctx.beginPath();
        // Polyfill for roundRect (Safari < 15.4, Firefox < 112)
        _roundRect(ctx, x, y, cellSize - pad, cellSize - pad, 4);
        ctx.fill();
      }
    }
  }

  /**
   * Draw a single tile (flower) at the given position.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} tile - Tile with { type, ... }
   * @param {number} x - Center x in canvas coords
   * @param {number} y - Center y in canvas coords
   * @param {number} scale - Uniform scale (0-1, for animations)
   * @param {number} alpha - Opacity (0-1)
   * @param {boolean} selected - Whether tile is currently selected (dragged over)
   * @param {boolean} matched - Whether tile is being matched (for removal anim)
   */
  drawTile(ctx, tile, x, y, scale = 1, alpha = 1, selected = false, matched = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Selection glow
    if (selected) {
      ctx.shadowColor = FLOWER_COLORS[tile.type] || '#fff';
      ctx.shadowBlur = 16;
    }

    // Matched tiles pulse effect
    if (matched) {
      ctx.globalAlpha = alpha * (0.5 + Math.sin(Date.now() * 0.008) * 0.3);
    }

    // Draw SVG flower image
    const img = FLOWER_IMAGES[tile.type] || FLOWER_IMAGES.daisy;
    if (img && img.complete && img.naturalWidth > 0) {
      const s = TILE_SIZE;
      const pad = 4;
      ctx.drawImage(img, -s / 2 + pad, -s / 2 + pad, s - pad * 2, s - pad * 2);
    }

    // Summer: sun-charged glow
    if (tile.special === 'charged') {
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 215, 0, 0.15)';
      ctx.fill();
      ctx.shadowColor = '#FFD700';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD700';
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Winter: frozen tile ice border
    if (tile.special === 'frozen') {
      ctx.strokeStyle = tile.hp > 1 ? 'rgba(100, 200, 255, 0.6)' : 'rgba(100, 200, 255, 0.3)';
      ctx.lineWidth = 2;
      ctx.strokeRect(-14, -14, 28, 28);
      if (tile.hp <= 1) {
        // Crack visual for cracked ice (hp=1)
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-10, -10);
        ctx.lineTo(0, -5);
        ctx.lineTo(10, -12);
        ctx.stroke();
      }
    }

    // Autumn: leaf cover overlay
    if (tile.leafCovered) {
      ctx.fillStyle = '#8B4513';
      ctx.beginPath();
      ctx.ellipse(0, 4, 12, 7, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#A0522D';
      ctx.beginPath();
      ctx.ellipse(-2, 2, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Stem
      ctx.strokeStyle = '#5D3A1A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2, -3);
      ctx.lineTo(6, -8);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Draw a glowing line along the currently dragged path of tiles.
   * @param {Array<{row:number, col:number}>} path - Array of tile grid positions
   */
  renderPreviewPath(path) {
    if (!path || path.length < 1) return;

    const ctx = this.ctx;
    ctx.save();

    // Draw connecting line segments
    ctx.beginPath();
    for (let i = 0; i < path.length; i++) {
      const col = path[i].col !== undefined ? path[i].col : path[i].x;
      const row = path[i].row !== undefined ? path[i].row : path[i].y;
      const cx = this.offsetX + col * TILE_SIZE + TILE_SIZE / 2;
      const cy = this.offsetY + row * TILE_SIZE + TILE_SIZE / 2;

      if (i === 0) {
        ctx.moveTo(cx, cy);
      } else {
        ctx.lineTo(cx, cy);
      }
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 12;
    ctx.stroke();

    // Draw dots on each tile in the path
    for (let i = 0; i < path.length; i++) {
      const col = path[i].col !== undefined ? path[i].col : path[i].x;
      const row = path[i].row !== undefined ? path[i].row : path[i].y;
      const cx = this.offsetX + col * TILE_SIZE + TILE_SIZE / 2;
      const cy = this.offsetY + row * TILE_SIZE + TILE_SIZE / 2;

      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.shadowBlur = 8;
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Trigger a full-screen bloom flash overlay.
   * @param {string} color - Hex color for the bloom
   */
  triggerBloomEffect(color = '#FFD700') {
    this.bloomAlpha = 0.7;
    this.bloomColor = color;
  }

  /**
   * Render the current bloom overlay (if active).
   * Call this AFTER drawing the board but BEFORE UI.
   * @param {number} dt - Delta time in seconds for fade
   */
  renderBloomOverlay(ctx, dt) {
    if (this.bloomAlpha <= 0) return;

    // Flash overlay
    ctx.save();
    ctx.globalAlpha = this.bloomAlpha;

    // Radial gradient flash centered
    const cx = this.canvasWidth / 2;
    const cy = 200;
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 400);
    gradient.addColorStop(0, this.bloomColor);
    gradient.addColorStop(0.4, this.bloomColor + '88');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.canvasWidth, 500);

    ctx.restore();

    // Fade out
    this.bloomAlpha -= dt * 0.8;
    if (this.bloomAlpha < 0) this.bloomAlpha = 0;
  }

  // ─── Special Indicators ──────────────────────────────────────────

  /**
   * Draw a seed indicator (small dot) on a tile.
   */
  _drawSeedIndicator(ctx, x, y) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + 12, y - 12, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD700';
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draw a frozen border (ice crystals) around a tile.
   */
  _drawFrozenBorder(ctx, x, y) {
    const half = TILE_SIZE / 2;
    const inset = 4;
    ctx.save();
    ctx.strokeStyle = 'rgba(180, 220, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#88CCFF';
    ctx.shadowBlur = 6;

    // Draw ice border
    ctx.beginPath();
    const corners = [
      [-half + inset, -half + inset],
      [half - inset, -half + inset],
      [half - inset, half - inset],
      [-half + inset, half - inset]
    ];
    ctx.moveTo(corners[0][0] + 4, corners[0][1]);
    for (let i = 0; i < 4; i++) {
      const [cx, cy] = corners[i];
      const [nx, ny] = corners[(i + 1) % 4];
      // Draw jagged ice edge with small zigzag
      this._iceZigzag(ctx, cx, cy, nx, ny);
    }
    ctx.closePath();
    ctx.stroke();

    // Inner frost shimmer
    ctx.fillStyle = 'rgba(200, 230, 255, 0.1)';
    ctx.fill();

    ctx.restore();
  }

  /**
   * Helper: draw a zigzag line for frozen border edges.
   */
  _iceZigzag(ctx, x1, y1, x2, y2) {
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const t1 = i / steps;
      const t2 = (i + 1) / steps;
      const mx = x1 + (x2 - x1) * t1;
      const my = y1 + (y2 - y1) * t1 + (i % 2 === 0 ? -3 : 3);
      if (i === 0) ctx.lineTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.lineTo(x2, y2);
  }

  // ─── Flower Drawing Methods ──────────────────────────────────────

  /**
   * Map of flower type names to their drawing functions.
   * Each function is drawn centered at (0,0) so the caller can translate.
   * @type {Object<string, Function>}
   */
  _flowerDrawers = {
    /**
     * Rose: layered concentric overlapping circles to simulate petals.
     */
    rose: (ctx, tile) => {
      const color = FLOWER_COLORS.rose;
      const darkColor = '#D94F6F';
      const lightColor = '#FF9EB5';
      const r = TILE_SIZE * 0.4;

      // Outer petals — overlapping circles
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const px = Math.cos(angle) * r * 0.55;
        const py = Math.sin(angle) * r * 0.55;
        ctx.beginPath();
        ctx.ellipse(px, py, r * 0.5, r * 0.35, angle, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? color : lightColor;
        ctx.fill();
      }

      // Middle layer petals
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + 0.3;
        const px = Math.cos(angle) * r * 0.3;
        const py = Math.sin(angle) * r * 0.3;
        ctx.beginPath();
        ctx.ellipse(px, py, r * 0.35, r * 0.25, angle, 0, Math.PI * 2);
        ctx.fillStyle = darkColor;
        ctx.fill();
      }

      // Center spiral
      for (let i = 0; i < 5; i++) {
        const innerR = r * (0.15 + i * 0.05);
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? darkColor : '#B83A5A';
        ctx.fill();
      }
    },

    /**
     * Tulip: U-shaped cup with slight opening at top and inner stamen.
     */
    tulip: (ctx, tile) => {
      const color = FLOWER_COLORS.tulip;
      const darkColor = '#D4B030';
      const lightColor = '#FFE680';
      const r = TILE_SIZE * 0.38;

      // Left petal (U-curve)
      ctx.beginPath();
      ctx.moveTo(0, r * 0.8);
      ctx.bezierCurveTo(-r * 0.9, r * 0.5, -r * 1.0, -r * 0.3, -r * 0.4, -r * 0.9);
      ctx.bezierCurveTo(-r * 0.15, -r * 1.1, 0, -r * 0.9, 0, -r * 0.6);
      ctx.bezierCurveTo(0, -r * 0.9, r * 0.15, -r * 1.1, r * 0.4, -r * 0.9);
      ctx.bezierCurveTo(r * 1.0, -r * 0.3, r * 0.9, r * 0.5, 0, r * 0.8);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = darkColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Interior highlight
      ctx.beginPath();
      ctx.moveTo(0, r * 0.3);
      ctx.bezierCurveTo(-r * 0.5, r * 0.1, -r * 0.6, -r * 0.3, -r * 0.2, -r * 0.6);
      ctx.bezierCurveTo(-r * 0.05, -r * 0.7, 0.05, -r * 0.7, 0.2, -r * 0.6);
      ctx.bezierCurveTo(r * 0.6, -r * 0.3, r * 0.5, r * 0.1, 0, r * 0.3);
      ctx.fillStyle = lightColor;
      ctx.fill();

      // Stamen center
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2);
      ctx.fillStyle = '#C8A020';
      ctx.fill();
      // Stamen dots
      for (let i = 0; i < 3; i++) {
        const sa = (i / 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(sa) * r * 0.35, Math.sin(sa) * r * 0.35, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#A08010';
        ctx.fill();
      }
    },

    /**
     * Daisy: multiple elliptical petals radiating around a bright center.
     */
    daisy: (ctx, tile) => {
      const color = FLOWER_COLORS.daisy;
      const darkColor = '#4E9E58';
      const centerColor = '#FFD93D';
      const r = TILE_SIZE * 0.38;
      const petalCount = 10;

      // Petals
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2;
        ctx.save();
        ctx.rotate(angle);
        ctx.translate(0, -r * 0.55);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.22, r * 0.45, 0, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? color : darkColor;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
        ctx.restore();
      }

      // Inner small petals
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + 0.2;
        ctx.save();
        ctx.rotate(angle);
        ctx.translate(0, -r * 0.3);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.12, r * 0.25, 0, 0, Math.PI * 2);
        ctx.fillStyle = darkColor;
        ctx.fill();
        ctx.restore();
      }

      // Center disk
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = centerColor;
      ctx.fill();
      ctx.strokeStyle = '#C8A020';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Center texture dots
      for (let i = 0; i < 7; i++) {
        const da = (i / 7) * Math.PI * 2;
        const dr = r * 0.1;
        ctx.beginPath();
        ctx.arc(Math.cos(da) * dr, Math.sin(da) * dr, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#B89620';
        ctx.fill();
      }
    },

    /**
     * Lily: trumpet shape with 6 pointed petals flaring outward.
     */
    lily: (ctx, tile) => {
      const color = FLOWER_COLORS.lily;
      const darkColor = '#1A6FD9';
      const lightColor = '#7AB8FF';
      const r = TILE_SIZE * 0.4;
      const petalCount = 6;

      // Long pointed petals
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2 - Math.PI / 2;
        ctx.save();
        ctx.rotate(angle);

        // Pointed petal shape using bezier
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(
          -r * 0.25, -r * 0.35,
          -r * 0.15, -r * 0.85,
          0, -r * 1.05
        );
        ctx.bezierCurveTo(
          r * 0.15, -r * 0.85,
          r * 0.25, -r * 0.35,
          0, 0
        );
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? color : lightColor;
        ctx.fill();
        // Petal center line
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.05);
        ctx.lineTo(0, -r * 0.9);
        ctx.strokeStyle = darkColor;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
      }

      // Trumpet throat (star shape)
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ta = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const tr = i % 2 === 0 ? r * 0.35 : r * 0.15;
        if (i === 0) ctx.moveTo(Math.cos(ta) * tr, Math.sin(ta) * tr);
        else ctx.lineTo(Math.cos(ta) * tr, Math.sin(ta) * tr);
      }
      ctx.closePath();
      ctx.fillStyle = darkColor;
      ctx.fill();

      // Central stigma
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD700';
      ctx.fill();
    },

    /**
     * Orchid: butterfly-like shape with broad lateral petals and a central lip.
     */
    violet: (ctx, tile) => {
      const color = FLOWER_COLORS.violet;
      const r = TILE_SIZE * 0.35;
      const cx = 0, cy = 0;

      // Simple violet: 5 rounded petals with darker center
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(angle) * r * 0.5,
          Math.sin(angle) * r * 0.5,
          r * 0.6, r * 0.35, angle, 0, Math.PI * 2
        );
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.85;
        ctx.fill();
      }
      // Center
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = '#9B59B6';
      ctx.globalAlpha = 1;
      ctx.fill();
      ctx.restore();
    },

    orchid: (ctx, tile) => {
      const color = FLOWER_COLORS.orchid;
      const darkColor = '#6E3490';
      const lightColor = '#C084E0';
      const centerColor = '#FFD700';
      const r = TILE_SIZE * 0.38;

      // Upper petals (smaller)
      for (let side = -1; side <= 1; side += 2) {
        ctx.save();
        ctx.rotate(side * 0.6);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.6, r * 0.25, r * 0.4, 0.2 * side, 0, Math.PI * 2);
        ctx.fillStyle = lightColor;
        ctx.fill();
        ctx.strokeStyle = darkColor;
        ctx.lineWidth = 0.5;
        ctx.stroke();
        ctx.restore();
      }

      // Lateral petals (large butterfly wings)
      for (let side = -1; side <= 1; side += 2) {
        ctx.save();
        ctx.rotate(side * 1.1);
        ctx.beginPath();
        ctx.ellipse(0, r * 0.15, r * 0.45, r * 0.55, side * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        // Wing vein
        ctx.beginPath();
        ctx.ellipse(0, r * 0.15, r * 0.2, r * 0.3, side * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = lightColor;
        ctx.fill();
        ctx.restore();
      }

      // Lower lip (characteristic orchid lip)
      ctx.beginPath();
      ctx.moveTo(0, r * 0.15);
      ctx.bezierCurveTo(r * 0.2, r * 0.3, r * 0.25, r * 0.55, 0, r * 0.65);
      ctx.bezierCurveTo(-r * 0.25, r * 0.55, -r * 0.2, r * 0.3, 0, r * 0.15);
      ctx.fillStyle = '#E8A0FF';
      ctx.fill();

      // Center column
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = centerColor;
      ctx.fill();

      // Two "eyes" on the lip
      for (let side = -1; side <= 1; side += 2) {
        ctx.beginPath();
        ctx.arc(side * r * 0.12, r * 0.35, 3, 0, Math.PI * 2);
        ctx.fillStyle = darkColor;
        ctx.fill();
      }
    },

    /**
     * Lotus: pointed overlapping petals with a pronounced center.
     */
    lotus: (ctx, tile) => {
      const color = FLOWER_COLORS.violet;
      const darkColor = '#D97020';
      const lightColor = '#FFB080';
      const r = TILE_SIZE * 0.4;
      const petalCount = 8;

      // Outer pointed petals
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2;
        ctx.save();
        ctx.rotate(angle);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(
          -r * 0.2, -r * 0.4,
          -r * 0.3, -r * 0.8,
          0, -r * 0.95
        );
        ctx.bezierCurveTo(
          r * 0.3, -r * 0.8,
          r * 0.2, -r * 0.4,
          0, 0
        );
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? color : lightColor;
        ctx.fill();

        // Petal center ridge
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.1);
        ctx.lineTo(0, -r * 0.8);
        ctx.strokeStyle = darkColor;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        ctx.restore();
      }

      // Inner petals (smaller, offset)
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + 0.3;
        ctx.save();
        ctx.rotate(angle);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(
          -r * 0.12, -r * 0.3,
          -r * 0.15, -r * 0.55,
          0, -r * 0.65
        );
        ctx.bezierCurveTo(
          r * 0.15, -r * 0.55,
          r * 0.12, -r * 0.3,
          0, 0
        );
        ctx.closePath();
        ctx.fillStyle = lightColor;
        ctx.fill();

        ctx.restore();
      }

      // Center receptacle
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fillStyle = '#C8A020';
      ctx.fill();

      // Visible seeds in center
      for (let i = 0; i < 5; i++) {
        const sa = (i / 5) * Math.PI * 2;
        const sd = r * 0.1;
        ctx.beginPath();
        ctx.arc(Math.cos(sa) * sd, Math.sin(sa) * sd, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#8B6914';
        ctx.fill();
      }
    }
  };
}

export default BoardRenderer;
