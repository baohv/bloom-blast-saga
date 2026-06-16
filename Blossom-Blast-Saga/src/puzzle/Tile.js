/**
 * Tile factory and type constants for Blossom Blast Saga.
 *
 * Each tile on the board is a plain object created by createTile().
 * The factory sets sensible defaults; game systems add transient animation
 * properties (targetY, startY) at runtime.
 *
 * @module Tile
 */

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** The six flower colours used for match groups. */
export const TILE_TYPES = [
  'rose',
  'lily',
  'daisy',
  'tulip',
  'orchid',
  'violet',
];

export const NUM_TILE_TYPES = TILE_TYPES.length;

/** Visual colour lookup – one CSS-friendly hex per type. */
export const TILE_COLORS = {
  rose:   '#FF6B8A',
  lily:   '#FFD166',
  daisy:  '#F0F0F0',
  tulip:  '#FF8A5C',
  orchid: '#C77DFF',
  violet: '#72DDF7',
};

/**
 * Tile state machine values.
 * @readonly
 * @enum {string}
 */
export const TILE_STATE = {
  IDLE:     'idle',
  SELECTED: 'selected',
  MATCHED:  'matched',
  FALLING:  'falling',
  FROZEN:   'frozen',
  CHARGED:  'charged',
};

/**
 * Special tile types.
 * @readonly
 * @enum {string}
 */
export const TILE_SPECIAL = {
  SEED:    'seed',
  RAINBOW: 'rainbow',
  FROZEN:  'frozen',
  CHARGED: 'charged',
};

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

/**
 * Create a new tile at the given grid position.
 *
 * @param {number} row  – 0-based row (top = 0).
 * @param {number} col  – 0-based column (left = 0).
 * @param {string} type – One of TILE_TYPES.
 * @returns {import('./types').Tile}
 */
export function createTile(row, col, type, special = null) {
  return {
    row,
    col,
    type,
    state: TILE_STATE.IDLE,
    special,
    hp: special === TILE_SPECIAL.FROZEN ? 2 : 1,
    leafCovered: false, // Autumn world: tile hidden under leaf
    alpha: 1,
    scale: 1,
    y: row * 64,
    fallProgress: 0,
  };
}
