import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Board, ROWS, COLS } from '../src/puzzle/Board.js';
import { TILE_STATE, TILE_TYPES } from '../src/puzzle/Tile.js';

describe('Board', () => {
  it('should export ROWS = 9 and COLS = 7 from config', () => {
    assert.equal(ROWS, 9);
    assert.equal(COLS, 7);
  });

  it('should create a grid with ROWS rows and COLS columns', () => {
    const board = new Board();

    assert.equal(board.rows, ROWS);
    assert.equal(board.cols, COLS);
    assert.equal(board.grid.length, ROWS);

    for (let r = 0; r < ROWS; r++) {
      assert.equal(board.grid[r].length, COLS, `Row ${r} should have ${COLS} columns`);
    }

    // All cells should be non-null
    let tileCount = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (board.grid[r][c] !== null) tileCount++;
      }
    }
    assert.equal(tileCount, ROWS * COLS);
  });

  it('should default flowerTypes to all TILE_TYPES when not specified', () => {
    const board = new Board();
    assert.deepEqual(board.flowerTypes, TILE_TYPES);
  });

  it('should respect flowerTypes restriction during construction', () => {
    const restricted = ['rose', 'daisy'];
    const board = new Board({ flowerTypes: restricted });

    assert.deepEqual(board.flowerTypes, restricted);

    // All tiles should be from the restricted set
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = board.grid[r][c];
        assert.ok(tile);
        assert.ok(
          restricted.includes(tile.type),
          `Tile at (${r},${c}) type "${tile.type}" not in restricted pool`
        );
      }
    }
  });

  it('should use opts.grid when provided', () => {
    const customGrid = [
      ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose'],
      ['lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily'],
      ['daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy'],
      ['tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy', 'tulip'],
      ['orchid', 'violet', 'rose', 'lily', 'daisy', 'tulip', 'orchid'],
      ['violet', 'rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet'],
      ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose'],
      ['lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily'],
      ['daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy'],
    ];
    const board = new Board({ grid: customGrid });

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = board.grid[r][c];
        assert.equal(tile.type, customGrid[r][c], `Mismatch at (${r},${c})`);
        assert.equal(tile.row, r);
        assert.equal(tile.col, c);
      }
    }
  });

  it('getTile should return tile at valid coordinates', () => {
    const board = new Board();
    const tile = board.getTile(0, 0);
    assert.ok(tile);
    assert.equal(tile.row, 0);
    assert.equal(tile.col, 0);
  });

  it('getTile should return null for out-of-bounds coordinates', () => {
    const board = new Board();
    assert.equal(board.getTile(-1, 0), null);
    assert.equal(board.getTile(0, -1), null);
    assert.equal(board.getTile(ROWS, 0), null);
    assert.equal(board.getTile(0, COLS), null);
  });

  it('setTile should create a tile at the given position', () => {
    const board = new Board();
    const tile = board.setTile(3, 4, 'rose');
    assert.equal(tile.row, 3);
    assert.equal(tile.col, 4);
    assert.equal(tile.type, 'rose');
    assert.equal(board.grid[3][4], tile);
  });

  it('setTile should throw for out-of-bounds', () => {
    const board = new Board();
    assert.throws(() => board.setTile(-1, 0), /out of bounds/);
    assert.throws(() => board.setTile(0, -1), /out of bounds/);
    assert.throws(() => board.setTile(ROWS, 0), /out of bounds/);
    assert.throws(() => board.setTile(0, COLS), /out of bounds/);
  });

  it('removeTile should set cell to null and mark tile as MATCHED', () => {
    const board = new Board();
    const tile = board.grid[2][3];
    board.removeTile(2, 3);

    assert.equal(board.grid[2][3], null);
    assert.equal(tile.state, TILE_STATE.MATCHED);
  });

  it('fillGaps should fill all null cells after removal', () => {
    const board = new Board();

    // Remove some tiles
    board.removeTile(0, 0);
    board.removeTile(1, 1);
    board.removeTile(3, 5);

    board.fillGaps();

    // Every cell should be non-null
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        assert.notEqual(board.grid[r][c], null, `Cell (${r},${c}) should not be null after fillGaps`);
      }
    }
  });

  it('fillGaps should compact tiles downward', () => {
    const customGrid = [
      ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose'],
      ['lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily'],
      ['daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy'],
      ['tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy', 'tulip'],
      ['orchid', 'violet', 'rose', 'lily', 'daisy', 'tulip', 'orchid'],
      ['violet', 'rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet'],
      ['rose', 'lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose'],
      ['lily', 'daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily'],
      ['daisy', 'tulip', 'orchid', 'violet', 'rose', 'lily', 'daisy'],
    ];
    const board = new Board({ grid: customGrid });

    // Remove tile at (8, 0) - bottom of column 0
    board.removeTile(8, 0);
    // Remove tile at (7, 0) - second from bottom
    board.removeTile(7, 0);

    board.fillGaps();

    // After fillGaps, column 0 should have:
    // - Rows 0-5: original tiles from rows 0-5 (unchanged types)
    // - Rows 6-8: newly spawned tiles (not null)
    for (let r = 0; r < ROWS; r++) {
      const tile = board.grid[r][0];
      assert.notEqual(tile, null, `Cell (${r},0) should not be null`);

      // Tiles that were in rows 0-5 should have been compacted but keep their type
      // Actually, compacted tiles from rows lower down - the compaction moves tiles down.
      // After removing (7,0) and (8,0), the column has tiles at rows 0-6.
      // Compacted: tiles from rows 0-5 remain, tiles from row 6 moves to row 6 (same).
      // Actually, the compaction moves non-null tiles down, so:
      // Original column 0: [rose, lily, daisy, tulip, orchid, violet, rose, lily, daisy]
      // Remove (7,0)=lily and (8,0)=daisy
      // Column: [rose, lily, daisy, tulip, orchid, violet, rose, null, null]
      // compacted (non-null in order): [rose, lily, daisy, tulip, orchid, violet, rose]
      // nullCount = 2, column = [null, null, rose, lily, daisy, tulip, orchid, violet, rose]
      // Row 0: null -> spawn new; Row 1: null -> spawn new
      // Row 2: rose (original row 0); Row 3: lily (original row 1); etc.
      assert.equal(tile.state, tile.row < 2 ? TILE_STATE.FALLING : TILE_STATE.IDLE);
    }
  });

  it('fillGaps should respect flowerTypes restriction for spawned tiles', () => {
    const board = new Board({ flowerTypes: ['rose'] });

    // All existing tiles should be 'rose' already
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        assert.equal(board.grid[r][c].type, 'rose');
      }
    }

    // Remove some tiles and fill
    board.removeTile(0, 0);
    board.removeTile(0, 1);
    board.removeTile(0, 2);

    board.fillGaps();

    // All tiles should still be 'rose'
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = board.grid[r][c];
        assert.ok(tile);
        assert.equal(tile.type, 'rose', `Tile at (${r},${c}) should be 'rose'`);
      }
    }
  });

  it('getNeighbors should return all orthogonally adjacent tiles', () => {
    const board = new Board();
    const neighbors = board.getNeighbors(1, 1);

    assert.equal(neighbors.length, 4);

    const coords = neighbors.map(t => `${t.row},${t.col}`).sort();
    assert.deepEqual(coords, ['0,1', '1,0', '1,2', '2,1']);
  });

  it('getNeighbors should return fewer for edge tiles', () => {
    const board = new Board();
    const corner = board.getNeighbors(0, 0);
    assert.equal(corner.length, 2);

    const edge = board.getNeighbors(0, 3);
    assert.equal(edge.length, 3);
  });

  it('isAdjacent should return true for orthogonally adjacent tiles', () => {
    const board = new Board();
    const t1 = board.grid[2][2];
    const t2 = board.grid[2][3];
    assert.ok(board.isAdjacent(t1, t2));
  });

  it('isAdjacent should return false for non-adjacent tiles', () => {
    const board = new Board();
    const t1 = board.grid[0][0];
    const t2 = board.grid[5][5];
    assert.equal(board.isAdjacent(t1, t2), false);
  });

  it('isAdjacent should return false for diagonal tiles', () => {
    const board = new Board();
    const t1 = board.grid[1][1];
    const t2 = board.grid[2][2];
    assert.equal(board.isAdjacent(t1, t2), false);
  });

  it('forEachTile should iterate over all non-null tiles', () => {
    const board = new Board();
    let count = 0;
    board.forEachTile((tile, row, col) => {
      count++;
      assert.ok(tile);
      assert.equal(tile.row, row);
      assert.equal(tile.col, col);
    });
    assert.equal(count, ROWS * COLS);
  });

  it('getAllTiles should return array of all tiles including nulls', () => {
    const board = new Board();
    const all = board.getAllTiles();
    assert.equal(all.length, ROWS * COLS);

    // After removing a tile, getTile should return null for that cell but getAllTiles still returns all entries
    board.removeTile(0, 0);
    const after = board.getAllTiles();
    assert.equal(after.length, ROWS * COLS);
    assert.equal(after[0], null); // First cell was removed
  });

  it('randomType should only return types from flowerTypes', () => {
    const restricted = ['orchid', 'violet'];
    const board = new Board({ flowerTypes: restricted });

    for (let i = 0; i < 100; i++) {
      const type = board.randomType();
      assert.ok(restricted.includes(type), `randomType returned "${type}" not in restricted pool`);
    }
  });
});
