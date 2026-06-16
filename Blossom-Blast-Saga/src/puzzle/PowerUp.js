/**
 * PowerUp — simple power-up system for Blossom Blast Saga.
 *
 * Each power-up has a type, description, and effect function.
 * Power-ups are earned through play (chains, bloom, level completion).
 *
 * @module PowerUp
 */

import { ROWS, COLS } from './Board.js';
import { TILE_STATE } from './Tile.js';

export const POWER_UPS = {
  watering_can: {
    name: 'Watering Can',
    icon: '💧',
    description: 'Water a 3×3 area — regrows flowers instantly',
  },
  sunflower_boost: {
    name: 'Sunflower Boost',
    icon: '🌻',
    description: 'Clears an entire row and column',
  },
  butterfly_swarm: {
    name: 'Butterfly Swarm',
    icon: '🦋',
    description: 'Randomly rearranges the board',
  },
};

/**
 * Activate a power-up on the board.
 * @param {string} type - Power-up type key (e.g. 'watering_can')
 * @param {Object} board - Board instance
 * @param {Object} target - { row, col } center of effect
 * @returns {boolean} Whether the power-up was used
 */
export function activatePowerUp(type, board, target) {
  switch (type) {
    case 'watering_can':
      return _wateringCan(board, target);
    case 'sunflower_boost':
      return _sunflowerBoost(board, target);
    case 'butterfly_swarm':
      return _butterflySwarm(board);
    default:
      console.warn(`[PowerUp] Unknown type: ${type}`);
      return false;
  }
}

/**
 * Watering Can: replace all tiles in a 3×3 area with random types
 * (clears any special properties too).
 * @private
 */
function _wateringCan(board, center) {
  const { row, col } = center;
  let affected = 0;

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const r = row + dr;
      const c = col + dc;
      const tile = board.getTile(r, c);
      if (tile) {
        tile.type = board.randomType();
        tile.special = null;
        tile.hp = 1;
        tile.state = TILE_STATE.IDLE;
        tile.leafCovered = false;
        affected++;
      }
    }
  }
  return affected > 0;
}

/**
 * Sunflower Boost: clears an entire row and column intersecting at the target.
 * @private
 */
function _sunflowerBoost(board, center) {
  const { row, col } = center;
  let affected = 0;

  // Clear row
  for (let c = 0; c < COLS; c++) {
    const tile = board.getTile(row, c);
    if (tile) {
      board.removeTile(row, c);
      affected++;
    }
  }
  // Clear column (skip the center which was already cleared)
  for (let r = 0; r < ROWS; r++) {
    if (r === row) continue;
    const tile = board.getTile(r, col);
    if (tile) {
      board.removeTile(r, col);
      affected++;
    }
  }
  return affected > 0;
}

/**
 * Butterfly Swarm: randomly reassigns all tile types on the board.
 * @private
 */
function _butterflySwarm(board) {
  let affected = 0;
  for (const tile of board.getAllTiles()) {
    if (tile) {
      tile.type = board.randomType();
      tile.special = null;
      tile.hp = 1;
      tile.state = TILE_STATE.IDLE;
      tile.leafCovered = false;
      affected++;
    }
  }
  return affected > 0;
}

/**
 * Check if a target position is valid for a power-up.
 * @param {Object} board - Board instance
 * @param {Object} target - { row, col }
 * @returns {boolean}
 */
export function isValidTarget(board, target) {
  return board.getTile(target.row, target.col) !== null;
}
