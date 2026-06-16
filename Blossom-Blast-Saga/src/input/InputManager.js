/**
 * InputManager — pointer drag handler for the game board.
 *
 * Captures pointerdown / pointermove / pointerup on the canvas and converts
 * canvas coordinates to grid positions.  During a drag it builds a path of
 * same-colour adjacent tiles and emits `'drag-end'` with the final path array
 * on the global EventBus.
 *
 * Works for both mouse and touch via unified Pointer Events.
 *
 * Usage:
 * ```js
 * const input = new InputManager(canvas);
 * input.setBoard(board);
 * input.setOffset(offsetX, offsetY);
 * input.enable();
 * ```
 *
 * @module InputManager
 */

import { bus } from '../core/EventBus.js';
import { BOARD_COLS, BOARD_ROWS, TILE_SIZE } from '../config.js';
import { TILE_SPECIAL } from '../puzzle/Tile.js';

export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
      console.error('[InputManager] Invalid canvas — input disabled');
      this.canvas = null;
      this.board = null;
      this._enabled = false;
      this.isDragging = false;
      this.path = [];
      this._onPointerDown = ()=>{};
      this._onPointerMove = ()=>{};
      this._onPointerUp = ()=>{};
      this._onPointerCancel = ()=>{};
      return;
    }
    this.canvas = canvas;
    this.board = null;

    /** @private Grid origin in canvas pixel coordinates. */
    this.offsetX = 0;
    this.offsetY = 80;

    /** @private */
    this.isDragging = false;
    this._enabled = false;

    /** @private Current drag path as an array of { row, col }. */
    this.path = [];

    // Bind handlers so they can be added / removed
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onPointerCancel = this._onPointerCancel.bind(this);

    // Prevent touch scrolling / mouse gesture interference
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', this._onPointerDown);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerup', this._onPointerUp);
    canvas.addEventListener('pointercancel', this._onPointerCancel);
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  // ── Configuration ──────────────────────────────────────────────────

  /**
   * Provide a reference to the game board for tile lookups.
   * @param {import('../puzzle/Board.js').Board} board
   */
  setBoard(board) {
    this.board = board;
  }

  /**
   * Set the pixel offset of the grid origin on the canvas.
   * @param {number} offsetX
   * @param {number} offsetY
   */
  setOffset(offsetX, offsetY) {
    this.offsetX = offsetX;
    this.offsetY = offsetY;
  }

  // ── Lifecycle ──────────────────────────────────────────────────────

  /** Whether input processing is currently active. */
  get isEnabled() {
    return this._enabled;
  }

  /** Start processing pointer input. */
  enable() {
    this._enabled = true;
  }

  /** Stop processing pointer input and reset any active drag. */
  disable() {
    this._enabled = false;
    this._resetDrag();
  }

  /** Clean up event listeners (call when this input is no longer needed). */
  destroy() {
    this.disable();
    if (!this.canvas) return;
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('pointercancel', this._onPointerCancel);
  }

  // ── Coordinate Conversion ──────────────────────────────────────────

  /**
   * Convert a pointer event's client coordinates to a grid { row, col }.
   * Returns null if the position falls outside the grid bounds.
   * @param {PointerEvent} event
   * @returns {{ row: number, col: number } | null}
   */
  getGridPos(event) {
    if (!this.canvas) return null;

    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;

    const canvasX = (event.clientX - rect.left) * scaleX;
    const canvasY = (event.clientY - rect.top) * scaleY;

    const col = Math.floor((canvasX - this.offsetX) / TILE_SIZE);
    const row = Math.floor((canvasY - this.offsetY) / TILE_SIZE);

    if (row < 0 || row >= BOARD_ROWS || col < 0 || col >= BOARD_COLS) {
      return null;
    }

    return { row, col };
  }

  // ── Event Handlers ─────────────────────────────────────────────────

  /** @private */
  _onPointerDown(event) {
    event.preventDefault();
    if (!this._enabled || !this.board) return;

    const pos = this.getGridPos(event);
    if (!pos) return;

    const tile = this.board.getTile(pos.row, pos.col);
    if (!tile) return;

    this.isDragging = true;
    this.path = [{ row: pos.row, col: pos.col }];

    // Visually select the starting tile
    tile.selected = true;
  }

  /** @private */
  _onPointerMove(event) {
    event.preventDefault();
    if (!this.isDragging || !this.board) return;

    const pos = this.getGridPos(event);
    if (!pos) return;

    const last = this.path[this.path.length - 1];

    // Skip if the pointer hasn't moved to a new cell
    if (last.row === pos.row && last.col === pos.col) return;

    // Must be orthogonally adjacent to the last tile in the path
    const dr = Math.abs(pos.row - last.row);
    const dc = Math.abs(pos.col - last.col);
    if (dr + dc !== 1) return;

    // Prevent revisiting a tile already in the path
    const visited = this.path.some(p => p.row === pos.row && p.col === pos.col);
    if (visited) return;

    const tile = this.board.getTile(pos.row, pos.col);
    if (!tile) return;

    // Tile must share the same type as the first tile in the path,
    // OR be a rainbow tile (matches any type)
    const firstTile = this.board.getTile(this.path[0].row, this.path[0].col);
    if (!firstTile) return;
    const isFirstRainbow = firstTile.special === TILE_SPECIAL.RAINBOW;
    const isTileRainbow = tile.special === TILE_SPECIAL.RAINBOW;
    if (!isFirstRainbow && !isTileRainbow && tile.type !== firstTile.type) return;

    // Extend the path
    this.path.push({ row: pos.row, col: pos.col });
    tile.selected = true;
  }

  /** @private */
  _onPointerUp(event) {
    event.preventDefault();
    if (!this.isDragging) return;
    this.isDragging = false;

    // Emit the final path for game logic to consume
    bus.emit('drag-end', this.path.slice());

    this._clearSelection();
    this.path = [];
  }

  /** @private */
  _onPointerCancel(event) {
    event.preventDefault();
    this._resetDrag();
  }

  // ── Internal helpers ───────────────────────────────────────────────

  /** @private Remove selection highlight from all path tiles. */
  _clearSelection() {
    if (!this.board) return;
    for (const pos of this.path) {
      const tile = this.board.getTile(pos.row, pos.col);
      if (tile) tile.selected = false;
    }
  }

  /** @private Reset drag state without emitting events. */
  _resetDrag() {
    this._clearSelection();
    this.isDragging = false;
    this.path = [];
  }
}
