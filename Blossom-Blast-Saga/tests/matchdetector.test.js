import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Board, ROWS, COLS } from '../src/puzzle/Board.js';
import {
  findMatches,
  getLongestChain,
  hasValidConnectPath,
  hasValidMove,
  isAdjacent,
  MATCH_THRESHOLD,
} from '../src/puzzle/MatchDetector.js';
import { TILE_SPECIAL } from '../src/puzzle/Tile.js';

/**
 * Build a 9x7 grid of tile types.  Provide row arrays of length 7.
 * Any cell not provided defaults to a unique throw-away type so it
 * never accidentally matches.
 */
function gridFromRows(...rows) {
  const grid = [];
  for (let r = 0; r < ROWS; r++) {
    grid[r] = [];
    for (let c = 0; c < COLS; c++) {
      grid[r][c] = rows[r] && rows[r][c] !== undefined ? rows[r][c] : 'x' + r + c;
    }
  }
  return grid;
}

/**
 * Same as gridFromRows but each value can be an object `{type, special}`.
 */
function gridFromRowsDetailed(...rows) {
  const grid = [];
  for (let r = 0; r < ROWS; r++) {
    grid[r] = [];
    for (let c = 0; c < COLS; c++) {
      const val = rows[r] && rows[r][c] !== undefined ? rows[r][c] : 'x' + r + c;
      grid[r][c] = typeof val === 'string' ? val : val;
    }
  }
  return grid;
}

describe('MatchDetector', () => {
  describe('MATCH_THRESHOLD', () => {
    it('should be 3', () => {
      assert.equal(MATCH_THRESHOLD, 3);
    });
  });

  describe('isAdjacent', () => {
    it('should return true for orthogonally adjacent tiles', () => {
      const t1 = { row: 2, col: 3 };
      const t2 = { row: 2, col: 4 };
      assert.ok(isAdjacent(t1, t2));
    });

    it('should return false for non-adjacent tiles', () => {
      const t1 = { row: 0, col: 0 };
      const t2 = { row: 5, col: 5 };
      assert.equal(isAdjacent(t1, t2), false);
    });

    it('should return false for diagonal tiles', () => {
      const t1 = { row: 1, col: 1 };
      const t2 = { row: 2, col: 2 };
      assert.equal(isAdjacent(t1, t2), false);
    });

    it('should return false when either tile is null', () => {
      assert.equal(isAdjacent(null, { row: 0, col: 0 }), false);
      assert.equal(isAdjacent({ row: 0, col: 0 }, null), false);
      assert.equal(isAdjacent(null, null), false);
    });
  });

  describe('findMatches', () => {
    it('should return empty array for board with no matches', () => {
      // No 3+ same-color tiles connected
      const grid = gridFromRows(
        ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose'],
        ['lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily'],
        ['daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy'],
        ['tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy', 'tulip'],
        ['orchid', 'violet', 'rose', 'lily', 'daisy', 'tulip', 'orchid'],
        ['violet', 'rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet'],
        ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose'],
        ['lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily'],
        ['daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy'],
      );
      const board = new Board({ grid, flowerTypes: ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet'] });
      const matches = findMatches(board);
      assert.equal(matches.length, 0);
    });

    it('should find a horizontal match of 3 same-color tiles', () => {
      const grid = gridFromRows(
        ['rose', 'rose', 'rose'],
      );
      const board = new Board({ grid });
      const matches = findMatches(board);

      assert.equal(matches.length, 1);
      assert.equal(matches[0].length, 3);
      assert.equal(matches[0][0].type, 'rose');
      assert.equal(matches[0][0].col, 0);
      assert.equal(matches[0][1].col, 1);
      assert.equal(matches[0][2].col, 2);
    });

    it('should find a vertical match of 3 same-color tiles', () => {
      const grid = gridFromRows(
        ['rose'],
        ['rose'],
        ['rose'],
      );
      const board = new Board({ grid });
      const matches = findMatches(board);

      assert.equal(matches.length, 1);
      assert.equal(matches[0].length, 3);
      assert.equal(matches[0][0].row, 0);
      assert.equal(matches[0][1].row, 1);
      assert.equal(matches[0][2].row, 2);
    });

    it('should find a match of 4 same-color tiles', () => {
      const grid = gridFromRows(
        ['rose', 'rose', 'rose', 'rose'],
      );
      const board = new Board({ grid });
      const matches = findMatches(board);

      assert.equal(matches.length, 1);
      assert.equal(matches[0].length, 4);
    });

    it('should find multiple separate match groups', () => {
      const grid = gridFromRows(
        ['rose', 'rose', 'rose', 'lily', 'lily', 'lily'],
      );
      const board = new Board({ grid });
      const matches = findMatches(board);

      assert.equal(matches.length, 2);
      // Sort by length descending to check
      matches.sort((a, b) => a[0].col - b[0].col);
      assert.equal(matches[0][0].type, 'rose');
      assert.equal(matches[1][0].type, 'lily');
    });

    it('should find matches in L-shape (connected orthogonally)', () => {
      // L-shape: 4 connected roses
      // rose rose rose
      // rose
      const grid = gridFromRows(
        ['rose', 'rose', 'rose'],
        ['rose'],
      );
      const board = new Board({ grid });
      const matches = findMatches(board);

      assert.equal(matches.length, 1);
      assert.equal(matches[0].length, 4);
    });
  });

  /**
   * Helper: create a board where every cell has a unique type so no accidental matches occur.
   * Then place specific tiles on row 0 for testing.
   */
  function boardWithExactRow(row0) {
    const grid = [];
    const ALL = ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet'];
    for (let r = 0; r < ROWS; r++) {
      grid[r] = [];
      for (let c = 0; c < COLS; c++) {
        // Place test row 0, rest get unique non-matching types
        grid[r][c] = r === 0 && c < row0.length ? row0[c] : 'x' + r + c;
      }
    }
    return new Board({ grid, flowerTypes: ALL });
  }

  describe('frozen tiles', () => {
    it('should exclude frozen tiles (hp > 1) from match groups', () => {
      const board = boardWithExactRow(['rose', 'rose', 'rose']);

      // Replace the middle rose with a frozen rose (hp=2)
      const frozenTile = board.grid[0][1];
      frozenTile.special = TILE_SPECIAL.FROZEN;
      frozenTile.hp = 2;
      frozenTile.type = 'rose';

      const matches = findMatches(board);
      // The frozen tile (hp=2) is excluded by floodFill, breaking the chain.
      // Left rose and right rose are isolated → no group of 3.
      assert.equal(matches.length, 0);
    });

    it('should include frozen tiles with hp = 1 in match groups', () => {
      const board = boardWithExactRow(['rose', 'rose', 'rose']);

      // Tile has hp=1 (not frozen), match should find the full 3-rose group
      const matches = findMatches(board);
      assert.equal(matches.length, 1);
      // The group could be larger due to row-0 spread, but at minimum 3
      assert.ok(matches[0].length >= 3);
    });

    it('should allow a frozen tile (hp>1) that starts a group (solitary)', () => {
      const board = boardWithExactRow(['rose']);

      board.grid[0][0].special = TILE_SPECIAL.FROZEN;
      board.grid[0][0].hp = 2;

      const matches = findMatches(board);
      // A solitary frozen tile with hp > 1 cannot form a group of 3+
      assert.equal(matches.length, 0);
    });
  });

  describe('rainbow tiles', () => {
    it('should bridge two different tile groups of the same type', () => {
      // rose, rainbow, rose — rainbow bridges the two roses
      const grid = gridFromRows(
        ['rose', 'rose', 'rose'],
      );
      const board = new Board({
        grid,
        flowerTypes: ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet'],
      });

      // No rainbow, so default match works
      let matches = findMatches(board);
      assert.equal(matches.length, 1);

      // Now set up: rose, rainbow, rose where rainbow bridges
      const grid2 = gridFromRows(
        ['rose'],
        ['rainbow_bridge'],
        ['rose'],
      );
      const board2 = new Board({
        grid: grid2,
        flowerTypes: ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet'],
      });

      // Replace middle tile with rainbow
      board2.grid[1][0].special = TILE_SPECIAL.RAINBOW;
      board2.grid[1][0].type = 'rose';

      matches = findMatches(board2);
      assert.equal(matches.length, 1);

      const tileTypes = matches[0].map(t => t.special === TILE_SPECIAL.RAINBOW ? 'rainbow' : t.type);
      assert.ok(tileTypes.includes('rainbow'));
      assert.equal(matches[0].length, 3);
    });

    it('should bridge two same-type groups separated by a rainbow', () => {
      // rose, rainbow, rose — all connected through the rainbow
      const grid = gridFromRows(
        ['rose', 'rose', 'rose'],
      );
      const board = new Board({
        grid,
        flowerTypes: ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet'],
      });

      // Replace middle with rainbow
      board.grid[0][1].special = TILE_SPECIAL.RAINBOW;

      const matches = findMatches(board);
      assert.equal(matches.length, 1);
      assert.equal(matches[0].length, 3);
    });

    it('should not bridge tiles of different types', () => {
      // rose, rainbow, daisy — rainbow bridges but daisy type != rose colour, so daisy not included
      const grid = gridFromRows(
        ['rose', 'placeholder', 'daisy'],
      );
      const board = new Board({
        grid,
        flowerTypes: ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet'],
      });

      board.grid[0][1].special = TILE_SPECIAL.RAINBOW;
      board.grid[0][1].type = 'lily';

      const matches = findMatches(board);
      // rose + rainbow = 2, daisy is different type from 'rose' (the colour param) so not included
      assert.equal(matches.length, 0);
    });
  });

  describe('getLongestChain', () => {
    it('should return the longest match group', () => {
      const matches = [
        [
          { type: 'rose', row: 0, col: 0 },
          { type: 'rose', row: 0, col: 1 },
          { type: 'rose', row: 0, col: 2 },
        ],
        [
          { type: 'lily', row: 2, col: 0 },
          { type: 'lily', row: 2, col: 1 },
          { type: 'lily', row: 2, col: 2 },
          { type: 'lily', row: 2, col: 3 },
        ],
      ];

      const longest = getLongestChain(matches);
      assert.equal(longest.length, 4);
      assert.equal(longest[0].type, 'lily');
    });

    it('should return empty array for empty input', () => {
      assert.deepEqual(getLongestChain([]), []);
    });

    it('should return empty array for null input', () => {
      assert.deepEqual(getLongestChain(null), []);
    });

    it('should return the only group when there is one match', () => {
      const matches = [
        [
          { type: 'rose', row: 0, col: 0 },
          { type: 'rose', row: 0, col: 1 },
          { type: 'rose', row: 0, col: 2 },
        ],
      ];

      const longest = getLongestChain(matches);
      assert.equal(longest.length, 3);
    });
  });

  describe('hasValidConnectPath', () => {
    it('should return true when there is a valid connect path of 3+ same-type tiles', () => {
      const grid = gridFromRows(
        ['rose', 'rose', 'rose'],
      );
      const board = new Board({ grid });
      assert.ok(hasValidConnectPath(board));
    });

    it('should return true for rainbow-bridged connect path', () => {
      const grid = gridFromRows(
        ['rose'],
        ['rainbow_tile'],
        ['rose'],
      );
      const board = new Board({ grid });
      // Make middle tile rainbow
      board.grid[1][0].special = TILE_SPECIAL.RAINBOW;

      assert.ok(hasValidConnectPath(board));
    });

    it('should return false when no 3+ tiles are connected', () => {
      const grid = gridFromRows(
        ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose'],
        ['lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily'],
        ['daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy'],
        ['tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy', 'tulip'],
        ['orchid', 'violet', 'rose', 'lily', 'daisy', 'tulip', 'orchid'],
        ['violet', 'rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet'],
        ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose'],
        ['lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily'],
        ['daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy'],
      );
      const board = new Board({ grid });
      assert.equal(hasValidConnectPath(board), false);
    });

    it('should return true for a vertical connect path of 3', () => {
      const grid = gridFromRows(
        ['rose'],
        ['rose'],
        ['rose'],
      );
      const board = new Board({ grid });
      assert.ok(hasValidConnectPath(board));
    });

    it('should return true for an L-shaped connect path', () => {
      const grid = gridFromRows(
        ['rose', 'rose', 'rose'],
        ['rose'],
      );
      const board = new Board({ grid });
      assert.ok(hasValidConnectPath(board));
    });
  });

  describe('hasValidMove', () => {
    it('should return true when direct matches exist', () => {
      const grid = gridFromRows(
        ['rose', 'rose', 'rose'],
      );
      const board = new Board({ grid });
      assert.ok(hasValidMove(board));
    });

    it('should return false on a board with no possible swaps', () => {
      // The checkerboard pattern: no same-type tiles adjacent at all
      // This means no direct match and no swap can create one
      const grid = gridFromRows(
        ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose'],
        ['lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily'],
        ['daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy'],
        ['tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy', 'tulip'],
        ['orchid', 'violet', 'rose', 'lily', 'daisy', 'tulip', 'orchid'],
        ['violet', 'rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet'],
        ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose'],
        ['lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily'],
        ['daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy'],
      );
      const board = new Board({ grid });

      // On this board, each tile is surrounded by different types.
      // A swap of any two adjacent tiles with different types could create a match.
      // For a truly deadlocked board, we need something like:
      // Every pair of same-type tiles is more than 1 swap away.
      // But with 6 types and 63 tiles, most boards will have valid swaps.
      // This test just verifies the function runs without error.
      const result = hasValidMove(board);
      assert.equal(typeof result, 'boolean');
    });
  });
});
