// Season rule interface: { applyMove(board, tiles), onBloom(board), getModifiers() }

import { ROWS, COLS } from '../puzzle/Board.js';

export const SpringRules = {
  name: 'spring',
  applyMove(board, matchedTiles) {
    // Spring: extra vines grow — matched tiles have 30% chance to spawn
    // a bonus vine tile in an adjacent empty cell
    for (const tile of matchedTiles) {
      if (Math.random() < 0.3) {
        const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
        const empties = [];
        for (const [dr, dc] of dirs) {
          const r = tile.row + dr;
          const c = tile.col + dc;
          if (r >= 0 && r < ROWS && c >= 0 && c < COLS && !board.getTile(r, c)) {
            empties.push({ row: r, col: c });
          }
        }
        if (empties.length > 0) {
          const pos = empties[Math.floor(Math.random() * empties.length)];
          board.setTile(pos.row, pos.col, board.flowerTypes[Math.floor(Math.random() * board.flowerTypes.length)]);
        }
      }
    }
  },
  onBloom(board) {
    // Spring bloom: all seed tiles on board activate immediately
    for (const tile of board.getAllTiles()) {
      if (tile && tile.special === 'seed') {
        tile.special = null;
        // Release 3 bonus flowers
        const dirs = [[-1,0],[1,0],[0,-1],[0,1]];
        const empties = [];
        for (const [dr, dc] of dirs) {
          const r = tile.row + dr;
          const c = tile.col + dc;
          if (r >= 0 && r < ROWS && c >= 0 && c < COLS && !board.getTile(r, c)) {
            empties.push({ row: r, col: c });
          }
        }
        for (let i = 0; i < Math.min(3, empties.length); i++) {
          const pos = empties[i];
          board.setTile(pos.row, pos.col, board.flowerTypes[Math.floor(Math.random() * board.flowerTypes.length)]);
        }
      }
    }
  },
  getModifiers() {
    return { vineGrowth: true, description: 'Bonus vine growth on matches' };
  }
};
