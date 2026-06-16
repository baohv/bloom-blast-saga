/**
 * Board – the 7 × 9 match-3 grid for Blossom Blast Saga.
 *
 * Responsibilities:
 *  - Store a 2-D array of tiles (row-major).
 *  - Provide safe access, mutation, and iteration helpers.
 *  - Orchestrate gravity: tiles fall to fill gaps and new tiles spawn at the
 *    top with a `fallProgress` value so the renderer can animate them in.
 *
 * @module Board
 */

import { createTile, TILE_TYPES, TILE_STATE } from './Tile.js';
import { BOARD_COLS, BOARD_ROWS, TILE_SIZE as CFG_TILE_SIZE } from '../config.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Use config.js as source of truth for dimensions. */
export const ROWS = BOARD_ROWS;  // 9
export const COLS = BOARD_COLS;  // 7
export const TILE_SIZE = CFG_TILE_SIZE;  // 64

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

/**
 * Return a random tile type from the given pool.
 * @param {string[]} pool
 * @returns {string}
 */
function randomType(pool) {
  return pool[Math.floor(Math.random() * pool.length)];
}

// ---------------------------------------------------------------------------
// Board
// ---------------------------------------------------------------------------

export class Board {
  /**
   * @param {Object} [opts] - Options object.
   * @param {string[]} [opts.flowerTypes] - Allowed flower types for this level (random spawns limited to these).
   * @param {string[][]} [opts.grid] - Optional hand-crafted grid layout.
   */
  constructor(opts) {
    this.rows = ROWS;
    this.cols = COLS;
    /** Allowed flower types — falls back to all if not specified. */
    this.flowerTypes = (opts && opts.flowerTypes) || [...TILE_TYPES];

    this.grid = [];
    for (let r = 0; r < ROWS; r++) {
      this.grid[r] = [];
      for (let c = 0; c < COLS; c++) {
        if (opts && opts.grid && opts.grid[r] && opts.grid[r][c]) {
          this.grid[r][c] = createTile(r, c, opts.grid[r][c]);
        } else {
          this.grid[r][c] = createTile(r, c, randomType(this.flowerTypes));
        }
      }
    }
  }

  /**
   * Return a random tile type from the allowed pool.
   * @returns {string}
   */
  randomType() {
    return this.flowerTypes[Math.floor(Math.random() * this.flowerTypes.length)];
  }

  // -----------------------------------------------------------------------
  // Accessors
  // -----------------------------------------------------------------------

  /**
   * Safe tile lookup – returns the tile or null when coordinates are invalid.
   * @param {number} row
   * @param {number} col
   * @returns {import('./types').Tile|null}
   */
  getTile(row, col) {
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return null;
    return this.grid[row][col] || null;
  }

  /**
   * Place (or overwrite) a tile at the given cell.
   * @param {number} row
   * @param {number} col
   * @param {string} type
   * @returns {import('./types').Tile} the newly created tile.
   */
  setTile(row, col, type) {
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
      throw new Error(`Board.setTile: (${row}, ${col}) is out of bounds.`);
    }
    const tile = createTile(row, col, type);
    this.grid[row][col] = tile;
    return tile;
  }

  /**
   * Mark a tile as matched and queue it for removal.
   * The cell is set to null; the caller is responsible for any animation.
   * @param {number} row
   * @param {number} col
   */
  removeTile(row, col) {
    const tile = this.getTile(row, col);
    if (tile) {
      tile.state = TILE_STATE.MATCHED;
    }
    this.grid[row][col] = null;
  }

  // -----------------------------------------------------------------------
  // Gravity / fill
  // -----------------------------------------------------------------------

  /**
   * Apply gravity: drop tiles into empty cells below, then spawn new random
   * tiles at the top to fill every column.  New tiles have `fallProgress = 0`
   * and their `row` / `y` set as if they started above the visible area so
   * the renderer can interpolate them falling into place.
   *
   * After this method the board is guaranteed to have no null cells.
   */
  fillGaps() {
    for (let c = 0; c < COLS; c++) {
      // --- Compact column (stable partition: non-null stay, nulls rise) ---
      const compacted = [];
      for (let r = 0; r < ROWS; r++) {
        const tile = this.grid[r][c];
        if (tile !== null) {
          compacted.push(tile);
        }
      }

      // Prepend nulls for rows that became empty
      const nullCount = ROWS - compacted.length;
      const column = new Array(nullCount).fill(null).concat(compacted);

      // Write column back and update row indices
      for (let r = 0; r < ROWS; r++) {
        this.grid[r][c] = column[r];
        if (column[r] !== null) {
          column[r].row = r;
          column[r].y = r * TILE_SIZE;
        }
      }

      // --- Spawn new tiles for remaining nulls at the top ---
      for (let r = 0; r < ROWS; r++) {
        if (this.grid[r][c] === null) {
          const tile = createTile(r, c, this.randomType());
          tile.state = TILE_STATE.FALLING;
          // start above the visible grid so it falls in
          tile.fallProgress = 0;
          tile.y = -TILE_SIZE;
          this.grid[r][c] = tile;
        }
      }
    }
  }

  // -----------------------------------------------------------------------
  // Neighbourhood
  // -----------------------------------------------------------------------

  /**
   * Check whether two tiles are orthogonally adjacent.
   * @param {import('./types').Tile} t1
   * @param {import('./types').Tile} t2
   * @returns {boolean}
   */
  isAdjacent(t1, t2) {
    if (!t1 || !t2) return false;
    const dr = Math.abs(t1.row - t2.row);
    const dc = Math.abs(t1.col - t2.col);
    return (dr + dc) === 1;
  }

  /**
   * Return all orthogonally-adjacent tiles for a given position.
   * Filters out-of-bounds neighbours.
   * @param {number} row
   * @param {number} col
   * @returns {import('./types').Tile[]}
   */
  getNeighbors(row, col) {
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const result = [];
    for (const [dr, dc] of dirs) {
      const tile = this.getTile(row + dr, col + dc);
      if (tile) result.push(tile);
    }
    return result;
  }

  // -----------------------------------------------------------------------
  // Iteration
  // -----------------------------------------------------------------------

  /**
   * Call `fn(tile, row, col)` for every non-null tile.
   * @param {(tile: import('./types').Tile, row: number, col: number) => void} fn
   */
  forEachTile(fn) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = this.grid[r][c];
        if (tile) fn(tile, r, c);
      }
    }
  }

  /**
   * Flat array of all current tiles (includes null cells).
   * @returns {import('./types').Tile[]}
   */
  getAllTiles() {
    const tiles = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        tiles.push(this.grid[r][c]);
      }
    }
    return tiles;
  }
}
