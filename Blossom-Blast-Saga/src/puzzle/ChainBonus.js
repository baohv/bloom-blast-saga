/**
 * ChainBonus – evaluates long-match rewards for Blossom Blast Saga.
 *
 * When a player forms a chain of 6+ tiles, special rewards are granted:
 *  - **6+ chain**: spawn a **Seed** tile at a random empty (or occupied,
 *    replaced) cell near the board centre.
 *  - **8+ chain**: additionally grants a **Rainbow Potion** (signalled via
 *    the return value).
 *
 * The Seed tile itself, when later matched, releases 3 random flowers onto
 * adjacent empty cells.
 *
 * @module ChainBonus
 */

import { createTile, TILE_SPECIAL, TILE_TYPES, NUM_TILE_TYPES } from './Tile.js';
import { ROWS, COLS } from './Board.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Chain length ≥ this value grants a Seed tile. */
const SEED_CHAIN_THRESHOLD = 6;
/** Chain length ≥ this value also grants a Rainbow Potion. */
const RAINBOW_CHAIN_THRESHOLD = 8;

/** Seed-release: number of random flowers spawned. */
const SEED_BURST_COUNT = 3;

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Return a random tile type string.
 * @returns {string}
 */
function randomType() {
  return TILE_TYPES[Math.floor(Math.random() * NUM_TILE_TYPES)];
}

/**
 * Manhattan distance from the board centre.
 * Centre is treated as (ROWS/2, COLS/2).
 *
 * @param {number} row
 * @param {number} col
 * @returns {number}
 */
function distFromCentre(row, col) {
  const cy = ROWS / 2;
  const cx = COLS / 2;
  return Math.abs(row - cy) + Math.abs(col - cx);
}

/**
 * Pick a tile position on the board, preferring empty cells closest to the
 * centre.  If no empty cells exist, falls back to any occupied cell closest
 * to the centre (replacing its tile).
 *
 * @param {import('./Board').Board} board
 * @returns {{ row: number, col: number }}
 */
function pickSeedPosition(board) {
  let best = null;
  let bestDist = Infinity;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const d = distFromCentre(r, c);
      if (d > bestDist) continue;

      const tile = board.getTile(r, c);
      const isEmpty = tile === null;

      // Prefer empty cells; otherwise take occupied but closer-to-centre.
      if (best === null || isEmpty || (!isEmpty && best.tile !== null && d < bestDist)) {
        best = { row: r, col: c, tile, isEmpty };
        bestDist = d;
      }
    }
  }

  // Guard — should never happen on a 7×9 board but keep TS happy.
  if (!best) return { row: Math.floor(ROWS / 2), col: Math.floor(COLS / 2) };

  return { row: best.row, col: best.col };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Evaluate the match chain and return any rewards earned.
 *
 * **Important**: this function does NOT mutate the board layout.  It
 * describes *what* should be granted; the caller invokes
 * `activateSeedTile` to place the seed when they are ready.
 *
 * @param {import('./Board').Board} board – current board state (used to pick
 *   seed position).
 * @param {number} chainLength – number of tiles in this match.
 * @returns {{ seedTile: { row: number, col: number } | null, rainbow: boolean }}
 */
export function evaluateChain(board, chainLength) {
  const result = { seedTile: null, rainbow: false };

  if (chainLength >= SEED_CHAIN_THRESHOLD) {
    const pos = pickSeedPosition(board);
    result.seedTile = pos;
  }

  if (chainLength >= RAINBOW_CHAIN_THRESHOLD) {
    result.rainbow = true;
  }

  return result;
}

/**
 * Place a Seed tile at the given position, replacing whatever is there.
 *
 * @param {import('./Board').Board} board
 * @param {{ row: number, col: number }} pos
 * @returns {import('./Tile').Tile} the newly placed Seed tile.
 */
export function activateSeedTile(board, pos) {
  const tile = createTile(pos.row, pos.col, TILE_TYPES[0]);
  tile.special = TILE_SPECIAL.SEED;
  tile.state = 'idle';
  board.grid[pos.row][pos.col] = tile;
  return tile;
}

/**
 * Trigger the burst effect of a Seed tile when it is matched.
 *
 * Spawns `SEED_BURST_COUNT` random flower tiles onto adjacent (orthogonal)
 * empty cells.  If fewer than that many adjacent cells are free, the excess
 * are silently dropped.
 *
 * @param {import('./Board').Board} board
 * @param {number} row – row of the matched Seed tile.
 * @param {number} col – col of the matched Seed tile.
 * @returns {import('./Tile').Tile[]} the newly spawned burst tiles.
 */
export function burstSeed(board, row, col) {
  const spawned = [];
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  // Fisher-Yates shuffle so burst direction order isn't predictable.
  for (let i = dirs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [dirs[i], dirs[j]] = [dirs[j], dirs[i]];
  }

  const neighbours = dirs.map(([dr, dc]) => ({
    r: row + dr,
    c: col + dc,
  }));

  for (const { r, c } of neighbours) {
    if (spawned.length >= SEED_BURST_COUNT) break;

    // Must be in bounds and empty.
    const existing = board.getTile(r, c);
    if (!existing && r >= 0 && r < ROWS && c >= 0 && c < COLS) {
      const burstTile = createTile(r, c, randomType());
      burstTile.state = 'falling';
      burstTile.y = -64; // animate in from above
      board.grid[r][c] = burstTile;
      spawned.push(burstTile);
    }
  }

  return spawned;
}
