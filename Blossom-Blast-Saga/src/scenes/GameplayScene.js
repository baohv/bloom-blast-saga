/**
 * GameplayScene — the main game orchestrator for Blossom Blast Saga.
 *
 * Creates and coordinates the Board, MatchDetector, BloomMeter, InputManager,
 * score tracking, and move management.  Implements the full game flow:
 *
 *   input → match → animate → chain bonus → bloom check → fill gaps
 *   → cascade check → win/loss check
 *
 * Communicates via the global EventBus for decoupled event propagation.
 *
 * @module GameplayScene
 */

import { bus } from '../core/EventBus.js';
import { Board } from '../puzzle/Board.js';
import { TILE_STATE, TILE_COLORS, TILE_SPECIAL } from '../puzzle/Tile.js';
import { findMatches, hasValidConnectPath } from '../puzzle/MatchDetector.js';
import { BloomMeter } from '../puzzle/BloomMeter.js';
import { evaluateChain, activateSeedTile, burstSeed } from '../puzzle/ChainBonus.js';
import { SeasonManager } from '../seasons/SeasonManager.js';
import { InputManager } from '../input/InputManager.js';
import { getLevel } from '../data/levels.js';
import { tween } from '../render/Tween.js';
import { POWER_UPS } from '../puzzle/PowerUp.js';
import {
  BOARD_COLS, BOARD_ROWS, TILE_SIZE,
  MIN_MATCH, BLOOM_CAPACITY,
  STAR_THRESHOLDS, CHAIN_FILL, GRID_OFFSET_Y as GRID_Y,
} from '../config.js';
import { particles } from '../render/ParticleSystem.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Points awarded per tile in a player-drag match. */
const BASE_POINTS_PER_TILE = 10;

/** Points per tile in a cascade match (automatic). */
const CASCADE_POINTS_PER_TILE = 5;

/** How long the match-animation phase lasts (ms). */
const MATCH_ANIM_MS = 300;

/** How long the fill-animation phase lasts (ms). */
const FILL_ANIM_MS = 350;

/** Number of tiles to convert during a bloom effect. */
const BLOOM_CONVERT_COUNT = 3;

/** Bonus points awarded when a bloom is triggered. */
const BLOOM_BONUS_POINTS = 500;

/** Moves threshold below which the counter turns red (used by renderer). */
const LOW_MOVES_WARNING = 3;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Offset X to centre the grid on a canvas of the given width.
 * @param {number} canvasWidth
 * @returns {number}
 */
function gridOffsetX(canvasWidth) {
  return Math.floor((canvasWidth - BOARD_COLS * TILE_SIZE) / 2);
}

/**
 * Calculate the number of stars earned.
 * @param {number} score
 * @param {number} targetScore
 * @returns {number} 1-3
 */
function calcStars(score, targetScore) {
  if (targetScore <= 0) return 3;
  const ratio = score / targetScore;
  if (ratio >= STAR_THRESHOLDS[2]) return 3;
  if (ratio >= STAR_THRESHOLDS[1]) return 2;
  return 1;
}

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

export class GameplayScene {
  constructor() {
    /** @type {Object} Scene state exposed to the Renderer. */
    this.state = {
      scene: 'gameplay',
      score: 0,
      movesRemaining: 0,
      movesTotal: 0,
      bloomFill: 0,
      bloomCapacity: BLOOM_CAPACITY,
      stars: 0,
      level: 1,
    };

    /** @private */
    this.board = null;
    this.bloomMeter = null;
    this.input = null;
    this.renderer = null;
    this._bloomTimeoutId = null;
    this._winTimeoutId = null;
    this._loseTimeoutId = null;
    this.seasonManager = new SeasonManager();

    /** @private Hint system — idle timer for path hint. */
    this._idleTimer = 0;
    this._hintPath = null;
    this._hintActive = false;

    /** @private Invalid move feedback — flashing red overlay. */
    this._invalidTimer = 0;
    this._invalidActive = false;

    /** @private Game flow state machine. */
    this._phase = 'idle'; // idle | matching | filling | cascade | bloom | win | lose
    this._phaseTimer = 0;
    this._canvasWidth = 480;

    /** @private Current level definition. */
    this._levelData = null;

    /** @private Track cleared flowers for clearFlowers target type. */
    this._clearedFlowerCount = 0;

    /** @private Matched-tile positions for the current round of removal. */
    this._matchedPositions = [];

    /**
     * Flower type the player needs to clear (parsed from special array).
     * @private
     */
    this._targetFlower = null;

    /**
     * Internal count of tiles currently being tween-animated.
     * Used to detect animation phase completion.
     * @private
     */
    this._animCount = 0;
    this._animTotal = 0;

    /** @private Bloom overlay state. */
    this._bloomActive = false;
    this._bloomTimer = 0;
    this._bloomConvertTargets = [];

    /** @private Whether the level has ended (win or lose). */
    this._levelEnded = false;

    // Bound handlers
    this._onDragEnd = this._onDragEnd.bind(this);
    this._onCanvasClick = this._onCanvasClick.bind(this);
  }

  // ── Lifecycle ─────────────────────────────────────────────────────

  /**
   * Enter the gameplay scene with the given level data.
   * @param {Object} [data]
   * @param {Object} [data.levelData] - Level definition from levels.js.
   * @param {Object} [data.renderer] - Reference to the Renderer.
   * @param {number} [data.canvasWidth] - Current canvas width.
   */
  enter(data) {
    // Clear stale timeouts from previous play session (retry/replay)
    if (this._bloomTimeoutId) { clearTimeout(this._bloomTimeoutId); this._bloomTimeoutId = null; }
    if (this._winTimeoutId) { clearTimeout(this._winTimeoutId); this._winTimeoutId = null; }
    if (this._loseTimeoutId) { clearTimeout(this._loseTimeoutId); this._loseTimeoutId = null; }

    this._levelData = (data && data.levelData) || getLevel(1);
    this._canvasWidth = (data && data.canvasWidth) || 480;
    if (data && data.renderer) {
      this.renderer = data.renderer;
    }

    // Reset game state
    this.state.scene = 'gameplay';
    this.state.score = 0;
    this.state.movesRemaining = this._levelData.moves;
    this.state.movesTotal = this._levelData.moves;
    this.state.level = this._levelData.id;
    this.state.bloomFill = 0;
    this.state.bloomCapacity = BLOOM_CAPACITY;
    this.state.stars = 0;

    this._clearedFlowerCount = 0;
    this._matchedPositions = [];
    this._phase = 'idle';
    this._phaseTimer = 0;
    this._levelEnded = false;
    this._bloomActive = false;
    this._bloomTimer = 0;
    this._bloomConvertTargets = [];
    this._stalemateButtons = [];
    this._animCount = 0;
    this._animTotal = 0;
    this._idleTimer = 0;
    this._hintPath = null;
    this._hintActive = false;

    // Parse target flower from special array
    this._targetFlower = null;
    if (this._levelData.special) {
      for (const s of this._levelData.special) {
        if (typeof s === 'string' && s.startsWith('clear:')) {
          this._targetFlower = s.slice(6);
        }
      }
    }

    // Create the board (restricts flower types based on level configuration)
    // Set season for rule dispatching
    this.seasonManager.setSeason(this._levelData.season || 'spring');

    this.board = new Board({
      flowerTypes: this._levelData.flowers,
    });

    // Bloom meter
    this.bloomMeter = new BloomMeter(BLOOM_CAPACITY);

    // Input manager (create if needed, with valid canvas guard)
    if (!this.input) {
      const canvas = (data && data.canvas) || document.querySelector('canvas');
      this.input = canvas ? new InputManager(canvas) : null;
    }
    if (this.input) {
      this.input.setBoard(this.board);
      const ox = gridOffsetX(this._canvasWidth);
      this.input.setOffset(ox, GRID_Y);
    }

    // Set board reference on the Renderer's BoardRenderer
    if (this.renderer) {
      this.renderer.setBoard(this.board);
    }

    // Clear any leftover particles and tweens
    particles.clear();
    tween.clear();

    // Prevent duplicate listeners — unregister first
    bus.off('drag-end', this._onDragEnd);
    bus.on('drag-end', this._onDragEnd);

    // Listen for canvas clicks (stalemate buttons)
    bus.off('canvas-click', this._onCanvasClick);
    bus.on('canvas-click', this._onCanvasClick);

    // Enable input
    if (this.input) this.input.enable();

    // Publish initial state for external UI
    this._publishState();
  }

  /**
   * @param {number} dt - Delta time in milliseconds.
   */
  update(dt) {
    // Update the global tween engine (animates clearing, falling tiles)
    tween.update(dt);

    // Update particles (dt is in seconds for the particle system)
    particles.update(dt / 1000);

    // Handle bloom overlay timing — track the visual fade.
    // Actual fill+gaps is done via setTimeout in _triggerBloomSequence.
    if (this._bloomActive) {
      this._bloomTimer += dt;
      if (this._bloomTimer > 1200) {
        this._bloomActive = false;
      }
    }

    // Check for animation phase completion (tween callbacks may not be
    // perfectly synchronous, so we also use a completion guard here).
    if ((this._phase === 'matching' || this._phase === 'filling') &&
        this._animTotal > 0 && this._animCount >= this._animTotal) {
      this._animCount = 0;
      this._animTotal = 0;
      this._advancePhase();
    }

    // Phase-specific update logic
    switch (this._phase) {
      case 'idle':
        // Hint system: track idle timer, show hint after 10s
        this._idleTimer += dt;
        if (this._idleTimer > 10000 && !this._hintActive) {
          this._showHint();
        }
        // Invalid feedback timer (frame-rate independent)
        if (this._invalidActive) {
          this._invalidTimer += dt;
          if (this._invalidTimer > 200) this._invalidActive = false;
        }
        break;

      case 'matching':
        this._phaseTimer += dt;
        // Fallback in case tweens somehow don't fire
        if (this._phaseTimer >= MATCH_ANIM_MS * 1.5) {
          this._advancePhase();
        }
        break;

      case 'filling':
        this._phaseTimer += dt;
        if (this._phaseTimer >= FILL_ANIM_MS * 1.5) {
          this._advancePhase();
        }
        break;

      case 'bloom':
        // Handled by _bloomActive timing above
        break;

      case 'win':
      case 'lose':
      case 'stalemate':
        // Terminal phase — do nothing
        break;
    }

    // Publish state for external UI every frame
    this._publishState();
  }

  /**
   * Render the gameplay scene.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    // Board grid and tiles are drawn by the BoardRenderer via the board
    // reference we set.  BoardRenderer is called from the external Renderer.
    // Particles are rendered by Renderer too.  Here we draw only scene-
    // specific overlays.

    // Invalid move flash (brief red overlay)
    this._renderInvalidFeedback(ctx, w, h);

    // Bloom overlay
    if (this._bloomActive) {
      this._renderBloomOverlay(ctx, w, h);
    }

    // Win overlay
    if (this._phase === 'win') {
      this._renderWinOverlay(ctx, w, h);
    }
    // Lose overlay
    if (this._phase === 'lose') {
      this._renderLoseOverlay(ctx, w, h);
    }

    // Stalemate overlay
    if (this._phase === 'stalemate') {
      this._renderStalemateOverlay(ctx, w, h);
    }

    // Hint: pulsing glow on valid connect path after 10s idle
    if (this._hintActive && this._hintPath && this._hintPath.length >= 3) {
      this._renderHintPath(ctx);
    }

    // During matching phase, ensure matched tiles show visual feedback
    // (the tile objects have their `matched` and `scale`/`alpha` props updated
    // by tweens; BoardRenderer reads them each frame.)
  }

  /** Cleanup on scene exit. */
  exit() {
    bus.off('drag-end', this._onDragEnd);
    bus.off('canvas-click', this._onCanvasClick);
    if (this.input) {
      this.input.disable();
    }
    // Clear pending timeouts to prevent race conditions
    if (this._bloomTimeoutId) { clearTimeout(this._bloomTimeoutId); this._bloomTimeoutId = null; }
    if (this._winTimeoutId) { clearTimeout(this._winTimeoutId); this._winTimeoutId = null; }
    if (this._loseTimeoutId) { clearTimeout(this._loseTimeoutId); this._loseTimeoutId = null; }
    this._phase = 'idle';
    this._phaseTimer = 0;
    particles.clear();
    tween.clear();
  }

  // ── Input Handling ────────────────────────────────────────────────

  /**
   * Handle a completed player drag.
   * @private
   * @param {Array<{row:number, col:number}>} path
   */
  _onDragEnd(path) {
    this._clearHint(); // player interacted — hide hint
    if (this._phase !== 'idle') return;

    // Invalid path feedback — flash red briefly
    if (!path || path.length < MIN_MATCH) {
      this._triggerInvalidFeedback();
      return;
    }

    // Validate all tiles in the path exist and are the same type
    const firstTile = this.board.getTile(path[0].row, path[0].col);
    if (!firstTile) { this._triggerInvalidFeedback(); return; }

    for (const pos of path) {
      const tile = this.board.getTile(pos.row, pos.col);
      if (!tile || tile.type !== firstTile.type) { this._triggerInvalidFeedback(); return; }
    }

    // Disable input during processing
    this.input.disable();

    // Store matched positions
    this._matchedPositions = path.map(p => ({ row: p.row, col: p.col }));

    // Emit particles at each tile position
    this._emitParticlesAt(this._matchedPositions, 6, {
      speed: 2.5, life: 0.6, size: 3, type: 'petal', gravity: true
    });

    // Enter matching animation phase
    this._phase = 'matching';
    this._phaseTimer = 0;

    // Mark tiles as matched for visual feedback and begin tween
    this._animCount = 0;
    this._animTotal = this._matchedPositions.length;

    for (const pos of this._matchedPositions) {
      const tile = this.board.getTile(pos.row, pos.col);
      if (tile) {
        tile.matched = true;
        tile.state = TILE_STATE.MATCHED;

        // Animate: scale down + fade out with slight stagger
        const delay = (pos.row * 0.5 + pos.col * 0.3) * 20;
        setTimeout(() => {
          tween.to(tile, { scale: 0, alpha: 0 }, MATCH_ANIM_MS, 'easeInCubic', () => {
            this._animCount++;
          });
        }, delay);
      } else {
        this._animCount++;
      }
    }
  }

  /**
   * Handle canvas clicks — used for stalemate buttons.
   * @private
   */
  _onCanvasClick(point) {
    if (this._phase !== 'stalemate' || !this._stalemateButtons) return;

    for (const btn of this._stalemateButtons) {
      const rx = btn.x - btn.w / 2;
      const ry = btn.y - btn.h / 2;
      if (point.x >= rx && point.x <= rx + btn.w && point.y >= ry && point.y <= ry + btn.h) {
        if (btn.id === 'reshuffle') {
          this._reshuffleBoard();
        } else if (btn.id === 'giveup') {
          this._lose();
        }
        break;
      }
    }
  }

  // ── Game Flow Phases ──────────────────────────────────────────────

  /**
   * Advance the game state machine to the next phase after animations
   * complete.  Called from update() when _animCount >= _animTotal.
   * @private
   */
  _advancePhase() {
    switch (this._phase) {
      case 'matching':
        this._afterMatchAnimation();
        break;

      case 'filling':
        this._afterFillAnimation();
        break;

      default:
        break;
    }
  }

  /**
   * Called after the match-clear animation finishes.
   * Removes tiles, scores, checks chain/bonuses, handles bloom, fills.
   * @private
   */
  _afterMatchAnimation() {
    const matchLength = this._matchedPositions.length;

    // 1a. Capture matched tiles for seasonal rules BEFORE removing them
    //     (season rules need the tile objects, not null positions)
    const _matchedTileObjects = this._matchedPositions
      .map(p => this.board.getTile(p.row, p.col))
      .filter(Boolean);

    // 1b. Remove matched tiles from board and track progress
    let actualRemoved = 0;
    for (const pos of this._matchedPositions) {
      const tile = this.board.getTile(pos.row, pos.col);

      // Track cleared flowers for clearFlowers target
      if (tile && this._targetFlower && tile.type === this._targetFlower) {
        this._clearedFlowerCount++;
      }

      // Check for seed burst before removing
      if (tile && tile.special === TILE_SPECIAL.SEED) {
        burstSeed(this.board, pos.row, pos.col);
      }

      // Frozen tiles: decrement HP instead of removing (2-hit mechanic)
      if (tile && tile.special === TILE_SPECIAL.FROZEN && tile.hp > 1) {
        tile.hp--;
        tile.state = TILE_STATE.IDLE;
        tile.scale = 1;
        tile.alpha = 1;
        tile.matched = false;
        continue; // Don't remove — just cracked
      }

      this.board.removeTile(pos.row, pos.col);
      actualRemoved++;
    }

    // 2. Score calculation (use actual removed count, not total path length
    //    since frozen tiles may have stayed)
    const matchScore = (actualRemoved || matchLength) * BASE_POINTS_PER_TILE;
    let chainBonusScore = 0;
    if (matchLength >= 6) {
      chainBonusScore = matchLength * 5;
    }
    this.state.score += matchScore + chainBonusScore;

    // 3. Chain rewards
    const chainResult = evaluateChain(this.board, matchLength);
    if (chainResult.seedTile) {
      activateSeedTile(this.board, chainResult.seedTile);
      bus.emit('play-sound', 'bloom');
    }
    if (chainResult.rainbow) {
      this.state.score += 100; // Rainbow bonus
    }

    // 4. Bloom meter fill
    const fillIdx = Math.min(matchLength - 2, CHAIN_FILL.length - 1);
    const fillAmount = fillIdx >= 0 ? CHAIN_FILL[fillIdx] : 0;
    const bloomEvent = this.bloomMeter.addFill(fillAmount);

    // 5. Apply seasonal rule (e.g., Summer: charge tiles, Autumn: drop leaves)
    // Uses _matchedTileObjects captured before removal in step 1a
    if (_matchedTileObjects.length > 0) {
      this.seasonManager.applyMove(this.board, _matchedTileObjects);
    }

    // 6. Decrement move
    this.state.movesRemaining--;

    // 6. Check win/loss before filling (score target may have been reached)
    this._checkWinLoss();
    if (this._phase === 'win' || this._phase === 'lose') return;

    // 7. Check if bloom triggered
    if (bloomEvent === 'bloom') {
      this._triggerBloomSequence();
      return; // Bloom sequence will call fill+gaps when done
    }

    // 8. Apply gravity and enter filling phase
    this._startFillPhase();
  }

  /**
   * Trigger the bloom effect: bonus, overlay, particle burst,
   * then fill gaps and check cascades.
   * @private
   */
  _triggerBloomSequence() {
    this._phase = 'bloom';
    this.state.score += BLOOM_BONUS_POINTS;

    // Apply seasonal bloom rule (e.g., Summer: consume charged, Autumn: uncover leaves)
    this.seasonManager.onBloom(this.board);

    // Visual effects — flash + bloom
    this._bloomActive = true;
    this._bloomTimer = 0;

    // Notify board renderer for golden flash overlay
    bus.emit('board-bloom');

    // Particle burst — golden ring + star burst + colored petals
    const cx = this._canvasWidth / 2;
    const cy = 200;
    particles.emitRing(cx, cy, 150, 40, '#FFD700');
    particles.emit(cx, cy, 25, '#FFD700', {
      speed: 5, life: 1.2, size: 5, type: 'star'
    });
    // Additional colorful petal burst for more juice
    for (const color of ['#FF6B8A', '#FFD93D', '#6BCB77', '#4D96FF', '#9B59B6']) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 80;
      particles.emit(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist, 8, color, {
        speed: 3, life: 0.8, size: 4, type: 'petal', gravity: true
      });
    }

    // Animate all tiles with a brief scale pop
    for (const tile of this.board.getAllTiles()) {
      if (tile && tile.state !== TILE_STATE.MATCHED) {
        tile.scale = 1.15;
        tween.to(tile, { scale: 1 }, 400, 'easeOutBounce');
      }
    }

    // Pick tiles to convert during bloom
    this._pickBloomConvertTargets();

    // Schedule fill after bloom visual finishes
    this._bloomTimeoutId = setTimeout(() => {
      this._applyBloomConversion();
      this._bloomActive = false;
      this._startFillPhase();
    }, 800);
  }

  /**
   * Pick random tiles to convert during bloom.
   * @private
   */
  _pickBloomConvertTargets() {
    const allTiles = [];
    for (let r = 0; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        const tile = this.board.getTile(r, c);
        if (tile && tile.state !== TILE_STATE.MATCHED) {
          allTiles.push(tile);
        }
      }
    }
    // Shuffle and pick
    for (let i = allTiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allTiles[i], allTiles[j]] = [allTiles[j], allTiles[i]];
    }
    this._bloomConvertTargets = allTiles.slice(0, BLOOM_CONVERT_COUNT);
  }

  /**
   * Apply bloom conversion: change selected tiles and pop particles.
   * @private
   */
  _applyBloomConversion() {
    const types = this._levelData
      ? [...this._levelData.flowers]
      : Object.keys(TILE_COLORS);

    for (const tile of this._bloomConvertTargets) {
      const otherTypes = types.filter(t => t !== tile.type);
      if (otherTypes.length > 0) {
        tile.type = otherTypes[Math.floor(Math.random() * otherTypes.length)];
        tile.state = TILE_STATE.IDLE;

        // Pop particle
        const ox = gridOffsetX(this._canvasWidth);
        const px = ox + tile.col * TILE_SIZE + TILE_SIZE / 2;
        const py = GRID_Y + tile.row * TILE_SIZE + TILE_SIZE / 2;
        particles.emit(px, py, 12, '#FFD700', {
          speed: 3, life: 0.8, size: 4, type: 'star'
        });
      }
    }
    this._bloomConvertTargets = [];
  }

  /**
   * Start the fill phase: apply gravity, animate tiles falling.
   * @private
   */
  _startFillPhase() {
    this._phase = 'filling';
    this._phaseTimer = 0;

    // Apply gravity (board.fillGaps spawns new tiles at the top)
    this.board.fillGaps();

    // Animate falling tiles (if any)
    this._animateFallingTiles(FILL_ANIM_MS, 'easeOutBounce');
  }

  /**
   * Called after fill animation completes.
   * Checks win/loss and cascading matches.
   * @private
   */
  _afterFillAnimation() {
    // Reset tile visual states for new tiles
    for (let r = 0; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        const tile = this.board.grid[r][c];
        if (tile) {
          tile.scale = 1;
          tile.alpha = 1;
          tile.matched = false;
          if (tile.state === TILE_STATE.FALLING) {
            tile.state = TILE_STATE.IDLE;
          }
        }
      }
    }

    this._checkWinLoss();
    if (this._phase === 'win' || this._phase === 'lose') {
      return;
    }

    // Check for cascading matches
    const cascades = findMatches(this.board);
    if (cascades.length > 0) {
      this._processCascade(cascades);
    } else {
      // Stalemate check: if no cascades AND no valid moves remain
      if (!hasValidConnectPath(this.board)) {
        this._phase = 'stalemate';
        this.state.stalemate = true;
        if (this.input) this.input.disable();
        bus.emit('play-sound', 'fail');
        return;
      }
      // No more cascades — return to idle
      this._phase = 'idle';
      if (this.input) this.input.enable();
    }
  }

  /**
   * Process a cascade set: remove tiles, score, refill, repeat.
   * Cascades are resolved with animation for visual impact.
   * @private
   * @param {Array<import('../puzzle/types').Tile[]>} cascadeGroups
   */
  _processCascade(cascadeGroups) {
    let cascadeTileCount = 0;
    const allCascadePositions = [];

    for (const group of cascadeGroups) {
      for (const tile of group) {
        const loadedTile = this.board.getTile(tile.row, tile.col);
        if (loadedTile) {
          allCascadePositions.push({ row: loadedTile.row, col: loadedTile.col });

          // Check for seed burst
          if (loadedTile.special === TILE_SPECIAL.SEED) {
            burstSeed(this.board, loadedTile.row, loadedTile.col);
          }

          // Track cleared flowers for clearFlowers target
          if (this._targetFlower && loadedTile.type === this._targetFlower) {
            this._clearedFlowerCount++;
          }

          // Frozen tiles in cascade: decrement HP, don't remove
          if (loadedTile.special === TILE_SPECIAL.FROZEN && loadedTile.hp > 1) {
            loadedTile.hp--;
            loadedTile.state = TILE_STATE.IDLE;
            continue;
          }

          this.board.removeTile(loadedTile.row, loadedTile.col);
          cascadeTileCount++;
        }
      }
    }

    if (cascadeTileCount > 0) {
      // Score (lower per-tile for cascades)
      this.state.score += cascadeTileCount * CASCADE_POINTS_PER_TILE;

      // Sound
      bus.emit('play-sound', cascadeTileCount >= 6 ? 'chain' : 'match');

      // Particles at cascade positions
      this._emitParticlesAt(allCascadePositions, 4, {
        speed: 2, life: 0.5, size: 2.5, type: 'petal', gravity: true
      });

      // Fill gaps and cascade again
      this.board.fillGaps();
      this._phase = 'filling';
      this._phaseTimer = 0;

      // Animate cascade fill
      this._animateFallingTiles(FILL_ANIM_MS * 0.7, 'easeOutCubic');
    } else {
      this._checkWinLoss();
      if (this._phase !== 'win' && this._phase !== 'lose') {
        this._phase = 'idle';
        if (this.input) this.input.enable();
      }
    }
  }

  // ── Win / Loss ────────────────────────────────────────────────────

  /**
   * Reshuffle the board when no valid moves remain.
   * Replaces all tiles with new random types until a valid move exists.
   * @private
   */
  _reshuffleBoard() {
    const maxAttempts = 50;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
          const tile = this.board.grid[r][c];
          if (tile) {
            tile.type = this.board.flowerTypes
              ? this.board.flowerTypes[Math.floor(Math.random() * this.board.flowerTypes.length)]
              : this.board.randomType();
            tile.special = null; // clear specials
          }
        }
      }
      if (hasValidConnectPath(this.board)) {
        // Cascade any matches created by the shuffle
        const cascades = findMatches(this.board);
        if (cascades.length > 0) {
          this._processCascade(cascades);
          return; // _processCascade will call _afterFillAnimation eventually
        }
        this._phase = 'idle';
        if (this.input) this.input.enable();
        return;
      }
    }
    // Fallback — show stalemate again so player can choose Give Up
    this._phase = 'stalemate';
    this.state.stalemate = true;
    if (this.input) this.input.disable();
  }

  /**
   * Evaluate win/loss conditions.
   * @private
   */
  _checkWinLoss() {
    if (this._levelEnded) return;

    // Win check
    if (this._levelData.targetType === 'score') {
      if (this.state.score >= this._levelData.targetValue) {
        this._win();
        return;
      }
    } else if (this._levelData.targetType === 'clearFlowers') {
      if (this._clearedFlowerCount >= this._levelData.targetValue) {
        this._win();
        return;
      }
    }

    // Loss check
    if (this.state.movesRemaining <= 0) {
      this._lose();
    }
  }

  /** @private */
  _win() {
    this._phase = 'win';
    this._levelEnded = true;
    if (this.input) this.input.disable();

    let stars;
    if (this._levelData.targetType === 'clearFlowers') {
      // For clearFlowers: stars based on moves remaining ratio
      const movesRemaining = this.state.movesRemaining;
      const totalMoves = this.state.movesTotal || this._levelData.moves;
      const ratio = totalMoves > 0 ? movesRemaining / totalMoves : 0;
      stars = ratio >= 0.5 ? 3 : ratio >= 0.25 ? 2 : 1;
    } else {
      stars = calcStars(this.state.score, this._levelData.targetValue);
    }
    this.state.stars = stars;

    bus.emit('play-sound', 'complete');

    // Grant Watering Can power-up on win (brief: MVP includes 1 power-up)
    this.state.powerUp = { type: 'watering_can', name: POWER_UPS.watering_can.name, count: 1 };

    // Particle celebration
    const canvas = this._getCanvas();
    if (canvas) {
      particles.emitRing(canvas.width / 2, canvas.height / 2, 200, 60, '#FFD700');
      particles.emit(canvas.width / 2, canvas.height / 2, 30, '#FFD700', {
        speed: 6, life: 2, size: 5, type: 'star'
      });
    }

    // Brief delay before transitioning
    this._winTimeoutId = setTimeout(() => {
      bus.emit('level-complete', {
        level: this._levelData.id,
        score: this.state.score,
        stars,
        won: true,
      });
    }, 800);
  }

  /** @private */
  _lose() {
    this._phase = 'lose';
    this._levelEnded = true;
    if (this.input) this.input.disable();

    this.state.stars = 0;

    bus.emit('play-sound', 'fail');

    this._loseTimeoutId = setTimeout(() => {
      bus.emit('level-complete', {
        level: this._levelData.id,
        score: this.state.score,
        stars: 0,
        won: false,
      });
    }, 800);
  }

  // ── Internal Helpers ──────────────────────────────────────────────

  /**
   * Collect all tiles that need to fall after fillGaps.
   * @private
   * @returns {Array} Tiles in FALLING state or above their target row.
   */
  _collectFallingTiles() {
    const fallingTiles = [];
    for (let r = 0; r < BOARD_ROWS; r++) {
      for (let c = 0; c < BOARD_COLS; c++) {
        const tile = this.board.grid[r][c];
        if (tile && (tile.state === TILE_STATE.FALLING || tile.y < r * TILE_SIZE)) {
          fallingTiles.push(tile);
        }
      }
    }
    return fallingTiles;
  }

  /**
   * Animate falling tiles to their target grid positions.
   * If no tiles need animation, advances to the fill completion phase
   * immediately.
   * @private
   * @param {number} duration - Tween duration in ms.
   * @param {string} easing - Easing function name.
   */
  _animateFallingTiles(duration, easing) {
    const fallingTiles = this._collectFallingTiles();

    if (fallingTiles.length === 0) {
      this._afterFillAnimation();
      return;
    }

    this._animCount = 0;
    this._animTotal = fallingTiles.length;

    for (const tile of fallingTiles) {
      tile.state = TILE_STATE.FALLING;
      const targetY = tile.row * TILE_SIZE;
      tile.y = -TILE_SIZE; // Start above visible area

      tween.to(tile, { y: targetY }, duration, easing, () => {
        tile.y = targetY; // Snap to exact
        tile.state = TILE_STATE.IDLE;
        this._animCount++;
      });
    }
  }

  /**
   * Emit particles at each position in the array.
   * @private
   * @param {Array<{row:number, col:number}>} positions
   * @param {number} countPerTile - Number of particles per tile.
   * @param {Object} opts - Particle options passed to particles.emit.
   */
  _emitParticlesAt(positions, countPerTile, opts) {
    const ox = gridOffsetX(this._canvasWidth);
    for (const pos of positions) {
      const tile = this.board.getTile(pos.row, pos.col);
      const px = ox + pos.col * TILE_SIZE + TILE_SIZE / 2;
      const py = GRID_Y + pos.row * TILE_SIZE + TILE_SIZE / 2;
      const color = tile
        ? (TILE_COLORS[tile.type] || '#FFD700')
        : '#FFD700';
      particles.emit(px, py, countPerTile, color, opts);
    }
  }

  // ── Rendering Overlays ───────────────────────────────────────────

  /**
   * Draw the bloom flash overlay.
   * @private
   */
  _renderBloomOverlay(ctx, w, h) {
    const progress = this._bloomTimer / 1000;
    if (progress >= 1) return;

    ctx.save();

    // Phase 1: White flash (0-15%) → Phase 2: Gold glow (15-60%) → Phase 3: Fade out (60-100%)
    if (progress < 0.15) {
      // Bright white flash
      const flashAlpha = (progress / 0.15) * 0.6;
      ctx.globalAlpha = flashAlpha;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
    } else if (progress < 0.6) {
      // Golden radial glow
      const glowAlpha = 0.5 * (1 - (progress - 0.15) / 0.45);
      ctx.globalAlpha = glowAlpha;
      const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, 300);
      gradient.addColorStop(0, 'rgba(255, 215, 0, 0.7)');
      gradient.addColorStop(0.5, 'rgba(255, 215, 0, 0.3)');
      gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    } else {
      // Fade out
      const fadeAlpha = 0.25 * (1 - (progress - 0.6) / 0.4);
      ctx.globalAlpha = fadeAlpha;
      const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, 250);
      gradient.addColorStop(0, 'rgba(255, 215, 0, 0.4)');
      gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  /**
   * Draw the win overlay.
   * @private
   */
  _renderWinOverlay(ctx, w, h) {
    ctx.save();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Title
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 20;
    ctx.font = 'bold 42px Arial, sans-serif';
    ctx.fillStyle = '#FFD700';
    ctx.fillText('Level Complete!', w / 2, h / 2 - 60);

    ctx.shadowBlur = 0;

    // Score
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${this.state.score.toLocaleString()} pts`, w / 2, h / 2 - 5);

    // Stars
    const starSize = 32;
    const spacing = 12;
    const totalW = 3 * starSize + 2 * spacing;
    const startX = (w - totalW) / 2 + starSize / 2;

    for (let i = 0; i < this.state.stars; i++) {
      this._drawStar(ctx, startX + i * (starSize + spacing), h / 2 + 35, starSize, true);
    }
    for (let i = this.state.stars; i < 3; i++) {
      this._drawStar(ctx, startX + i * (starSize + spacing), h / 2 + 35, starSize, false);
    }

    ctx.restore();
  }

  /**
   * Draw the lose overlay.
   * @private
   */
  _renderLoseOverlay(ctx, w, h) {
    ctx.save();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.shadowColor = '#FF6B6B';
    ctx.shadowBlur = 16;
    ctx.font = 'bold 38px Arial, sans-serif';
    ctx.fillStyle = '#FF6B6B';
    ctx.fillText('Out of Moves', w / 2, h / 2 - 40);

    ctx.shadowBlur = 0;

    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`Score: ${this.state.score.toLocaleString()}`, w / 2, h / 2 + 20);

    // Show objective progress
    if (this._levelData) {
      ctx.font = '16px Arial, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      if (this._levelData.targetType === 'score') {
        ctx.fillText(`Target: ${this._levelData.targetValue.toLocaleString()}`, w / 2, h / 2 + 55);
      } else if (this._levelData.targetType === 'clearFlowers' && this._targetFlower) {
        ctx.fillText(
          `Cleared ${this._targetFlower}s: ${this._clearedFlowerCount}/${this._levelData.targetValue}`,
          w / 2, h / 2 + 55
        );
      }
    }

    ctx.restore();
  }

  /**
   * Draw the stalemate overlay — board has no valid moves, offer choices.
   * @private
   */
  _renderStalemateOverlay(ctx, w, h) {
    ctx.save();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.shadowColor = '#FFA500';
    ctx.shadowBlur = 16;
    ctx.font = 'bold 32px Arial, sans-serif';
    ctx.fillStyle = '#FFA500';
    ctx.fillText('No More Moves!', w / 2, h / 2 - 60);

    ctx.shadowBlur = 0;
    ctx.font = '16px Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('The board is stuck — what would you like to do?', w / 2, h / 2 - 15);

    // Store button bounds for click handling
    this._stalemateButtons = [];

    // Reshuffle button
    const btnW = 180, btnH = 44;
    const reshuffleBtn = { id: 'reshuffle', x: w / 2, y: h / 2 + 40, w: btnW, h: btnH, label: '🔄 Reshuffle Board' };
    this._stalemateButtons.push(reshuffleBtn);
    this._drawButton(ctx, reshuffleBtn, '#4CAF50');

    // Give up button
    const giveupBtn = { id: 'giveup', x: w / 2, y: h / 2 + 100, w: btnW, h: btnH, label: '🚩 Give Up' };
    this._stalemateButtons.push(giveupBtn);
    this._drawButton(ctx, giveupBtn, '#F44336');

    ctx.restore();
  }

  /**
   * Draw a rounded button.
   * @private
   */
  _drawButton(ctx, btn, color) {
    const x = btn.x - btn.w / 2;
    const y = btn.y - btn.h / 2;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, btn.w, btn.h, 8) : ctx.rect(x, y, btn.w, btn.h);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(btn.label, btn.x, btn.y);
  }

  /**
   * Draw a 5-point star.
   * @private
   */
  _drawStar(ctx, cx, cy, size, filled) {
    ctx.save();
    ctx.translate(cx, cy);

    const spikes = 5;
    const outerR = size / 2;
    const innerR = outerR * 0.4;

    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
      else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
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

    ctx.restore();
  }

  // ── Utility ──────────────────────────────────────────────────────

  /**
   * Get the canvas element from the DOM.
   * @private
   * @returns {HTMLCanvasElement|null}
   */
  _getCanvas() {
    return typeof document !== 'undefined' ? document.querySelector('canvas') : null;
  }

  /**
   * Publish current game state to the global object consumed by the
   * external Renderer.  The Renderer reads window.gameState each frame.
   * @private
   */
  _publishState() {
    if (typeof window !== 'undefined' && window.gameState) {
      window.gameState.scene = 'gameplay';
      window.gameState.score = this.state.score;
      window.gameState.movesRemaining = this.state.movesRemaining;
      window.gameState.bloomFill = this.bloomMeter ? this.bloomMeter.getFill() : 0;
      window.gameState.bloomCapacity = BLOOM_CAPACITY;
      window.gameState.level = this._levelData ? this._levelData.id : 1;
      window.gameState.stars = this.state.stars;
    }
  }

  // ── Hint System ────────────────────────────────────────────────────

  /** Hint display duration in ms. */
  _showHint() {
    if (this._phase !== 'idle') return;
    const cascades = findMatches(this.board);
    if (!cascades || cascades.length === 0) return;

    // Pick the longest match group as the hint path
    const longest = cascades.reduce((a, b) => (a.length >= b.length ? a : b));
    this._hintPath = longest.slice(0, Math.min(longest.length, 5));
    this._hintActive = true;

    // Reset idle timer so hint doesn't flash every frame
    this._idleTimer = 0;
  }

  /**
   * Reset the hint when the player interacts.
   * Called from input handlers.
   */
  _clearHint() {
    this._hintActive = false;
    this._hintPath = null;
    this._idleTimer = 0;
  }

  // ── Invalid Feedback ──────────────────────────────────────────────

  /** Trigger the red flash for invalid input. */
  _triggerInvalidFeedback() {
    this._invalidActive = true;
    this._invalidTimer = 0;
  }

  /**
   * Render the invalid feedback overlay (red flash).
   * Called from render() — fades out over 200ms.
   */
  _renderInvalidFeedback(ctx, w, h) {
    if (!this._invalidActive) return;
    const progress = this._invalidTimer / 200;
    if (progress >= 1) { this._invalidActive = false; return; }
    const alpha = (1 - progress) * 0.5;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /**
   * Render the hint path as a pulsing glow.
   * @private
   */
  _renderHintPath(ctx) {
    if (!this._hintPath || this._hintPath.length < 3) return;
    const ox = gridOffsetX(this._canvasWidth);
    const pulse = 0.4 + Math.sin(Date.now() * 0.005) * 0.3;

    ctx.save();
    ctx.globalAlpha = pulse;

    // Draw connecting line
    ctx.beginPath();
    for (let i = 0; i < this._hintPath.length; i++) {
      const px = ox + this._hintPath[i].col * TILE_SIZE + TILE_SIZE / 2;
      const py = GRID_Y + this._hintPath[i].row * TILE_SIZE + TILE_SIZE / 2;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 15;
    ctx.stroke();

    // Draw dots on tiles
    for (const pos of this._hintPath) {
      const px = ox + pos.col * TILE_SIZE + TILE_SIZE / 2;
      const py = GRID_Y + pos.row * TILE_SIZE + TILE_SIZE / 2;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD700';
      ctx.shadowBlur = 10;
      ctx.fill();
    }

    ctx.restore();
  }
}
