import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createTile, TILE_STATE, TILE_SPECIAL, TILE_TYPES, NUM_TILE_TYPES, TILE_COLORS } from '../src/puzzle/Tile.js';

describe('Tile', () => {
  it('should export TILE_STATE with correct values', () => {
    assert.equal(TILE_STATE.IDLE, 'idle');
    assert.equal(TILE_STATE.SELECTED, 'selected');
    assert.equal(TILE_STATE.MATCHED, 'matched');
    assert.equal(TILE_STATE.FALLING, 'falling');
    assert.equal(TILE_STATE.FROZEN, 'frozen');
    assert.equal(TILE_STATE.CHARGED, 'charged');
  });

  it('should export TILE_SPECIAL with correct values', () => {
    assert.equal(TILE_SPECIAL.SEED, 'seed');
    assert.equal(TILE_SPECIAL.RAINBOW, 'rainbow');
    assert.equal(TILE_SPECIAL.FROZEN, 'frozen');
    assert.equal(TILE_SPECIAL.CHARGED, 'charged');
  });

  it('should export all TILE_TYPES', () => {
    assert.ok(Array.isArray(TILE_TYPES));
    assert.equal(TILE_TYPES.length, 6);
    assert.ok(TILE_TYPES.includes('rose'));
    assert.ok(TILE_TYPES.includes('lily'));
    assert.ok(TILE_TYPES.includes('daisy'));
    assert.ok(TILE_TYPES.includes('tulip'));
    assert.ok(TILE_TYPES.includes('orchid'));
    assert.ok(TILE_TYPES.includes('violet'));
  });

  it('createTile should return correct structure', () => {
    const tile = createTile(3, 5, 'rose');

    assert.equal(tile.row, 3);
    assert.equal(tile.col, 5);
    assert.equal(tile.type, 'rose');
    assert.equal(tile.state, TILE_STATE.IDLE);
    assert.equal(tile.special, null);
    assert.equal(tile.hp, 1);
    assert.equal(tile.alpha, 1);
    assert.equal(tile.scale, 1);
    assert.equal(tile.y, 3 * 64);
    assert.equal(tile.fallProgress, 0);
  });

  it('createTile should create a frozen tile with hp=2 when special is FROZEN', () => {
    const tile = createTile(0, 0, 'rose', TILE_SPECIAL.FROZEN);

    assert.equal(tile.type, 'rose');
    assert.equal(tile.special, TILE_SPECIAL.FROZEN);
    assert.equal(tile.hp, 2);
    assert.equal(tile.state, TILE_STATE.IDLE);
  });

  it('createTile should create a rainbow tile with hp=1', () => {
    const tile = createTile(1, 2, 'lily', TILE_SPECIAL.RAINBOW);

    assert.equal(tile.type, 'lily');
    assert.equal(tile.special, TILE_SPECIAL.RAINBOW);
    assert.equal(tile.hp, 1);
  });

  it('createTile should create a seed tile with hp=1', () => {
    const tile = createTile(4, 3, 'daisy', TILE_SPECIAL.SEED);

    assert.equal(tile.type, 'daisy');
    assert.equal(tile.special, TILE_SPECIAL.SEED);
    assert.equal(tile.hp, 1);
  });

  it('createTile should create a charged tile with hp=1', () => {
    const tile = createTile(2, 6, 'tulip', TILE_SPECIAL.CHARGED);

    assert.equal(tile.type, 'tulip');
    assert.equal(tile.special, TILE_SPECIAL.CHARGED);
    assert.equal(tile.hp, 1);
  });

  it('createTile should set y based on row * TILE_SIZE (64)', () => {
    for (let row = 0; row < 5; row++) {
      const tile = createTile(row, 0, 'violet');
      assert.equal(tile.y, row * 64);
    }
  });

  it('NUM_TILE_TYPES should match TILE_TYPES length', () => {
    assert.equal(NUM_TILE_TYPES, TILE_TYPES.length);
  });

  it('TILE_COLORS should have entries for each tile type', () => {
    for (const type of TILE_TYPES) {
      assert.ok(TILE_COLORS[type], `Missing color for ${type}`);
    }
  });
});
