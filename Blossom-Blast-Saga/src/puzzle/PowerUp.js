/**
 * PowerUp — simple power-up system for Blossom Blast Saga.
 *
 * Each power-up has a type, description, and effect function.
 * Power-ups are earned through play (chains, bloom, level completion).
 *
 * @module PowerUp
 */

import { Board } from './Board.js';
import { TILE_TYPES, TILE_STATE } from './Tile.js';

export const POWER_UPS = {
  watering_can: {
    name: 'Watering Can',
    icon: '💧',
    description: 'Water a 3×3 area — regrows flowers instantly',
  },
  // Post-MVP additions would go here:
  // sunflower_boost: { ... },
  // butterfly_swarm: { ... },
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
        affected++;
      }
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
