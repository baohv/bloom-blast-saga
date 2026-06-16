// Season rule interface: { applyMove(board, tiles), onBloom(board), getModifiers() }

import { ROWS, COLS } from '../puzzle/Board.js';

export const AutumnRules = {
  name: 'autumn',

  /**
   * Autumn: after each move, there's a chance leaves drift onto empty cells,
   * covering them until matched through.
   */
  applyMove(board) {
    // After a match, 1-2 random empty cells get covered by a leaf
    const empties = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = board.grid[r][c];
        if (tile && tile.state === 'idle' && !tile.leafCovered && Math.random() < 0.05) {
          tile.leafCovered = true;
          empties.push(tile);
          if (empties.length >= 2) break;
        }
      }
      if (empties.length >= 2) break;
    }
  },

  /**
   * Autumn bloom: all leaves are swept away (uncover all tiles).
   */
  onBloom(board) {
    for (const tile of board.getAllTiles()) {
      if (tile && tile.leafCovered) {
        tile.leafCovered = false;
      }
    }
  },

  getModifiers() {
    return {
      driftingLeaves: true,
      description: 'Leaves drift and cover tiles',
    };
  },
};
