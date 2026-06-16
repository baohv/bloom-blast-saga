/**
 * MatchDetector – flood-fill match finder for Blossom Blast Saga.
 *
 * The detector scans every cell in the board and, when it finds a tile that
 * hasn't been visited, performs a BFS (4-directional) over orthogonally
 * connected tiles of the same colour.  Groups that meet the match threshold
 * (≥ 3 tiles) are returned as match groups.
 *
 * Special tiles (seed, rainbow, frozen, charged) are handled:
 *  - **Frozen**: treated as the underlying colour (its `type`); cleared after
 *    one match pass is not enough – it needs two hits (hp -= 1).
 *  - **Rainbow**: matches **any** colour – it bridges groups of different
 *    colours.  For simplicity the BFS treats rainbow as matching the colour
 *    of the first tile in its group.
 *  - **Seed / Charged**: participate in normal colour matching.
 *
 * @module MatchDetector
 */

import { TILE_SPECIAL } from './Tile.js';
import { ROWS, COLS } from './Board.js';

// --------------------------------------------------------------------------
// Constants
// --------------------------------------------------------------------------

/** Minimum tiles that must be connected to form a match. */
export const MATCH_THRESHOLD = 3;

// --------------------------------------------------------------------------
// Core
// --------------------------------------------------------------------------

/**
 * Convenience – same as {@link isAdjacent} but works with two tile objects.
 * @param {import('./Tile').Tile} t1
 * @param {import('./Tile').Tile} t2
 * @returns {boolean}
 */
export function isAdjacent(t1, t2) {
  if (!t1 || !t2) return false;
  const dr = Math.abs(t1.row - t2.row);
  const dc = Math.abs(t1.col - t2.col);
  return dr + dc === 1;
}

/**
 * Compare the effective colour of a tile, accounting for rainbow bridging.
 *
 * @param {import('./Tile').Tile} tile
 * @param {string} colour – the colour to test against.
 * @returns {boolean}
 */
function colourMatch(tile, colour) {
  if (!tile) return false;
  if (tile.special === TILE_SPECIAL.RAINBOW) return true;
  return tile.type === colour;
}

/**
 * Run a BFS from the given cell to find all connected tiles of the same
 * colour (or compatible via rainbow).
 *
 * @param {import('./Board').Board} board
 * @param {number} startRow
 * @param {number} startCol
 * @param {Set<string>} visited – set of `"row,col"` strings already visited.
 * @param {string} colour – the colour to match against.
 * @returns {import('./Tile').Tile[]} connected group (may be empty).
 */
function floodFill(board, startRow, startCol, visited, colour) {
  const group = [];
  const queue = [[startRow, startCol]];
  const key = `${startRow},${startCol}`;

  if (visited.has(key)) return group;

  visited.add(key);
  const startTile = board.getTile(startRow, startCol);
  if (!startTile) return group;

  group.push(startTile);

  while (queue.length > 0) {
    const [r, c] = queue.shift();

    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = r + dr;
      const nc = c + dc;
      const nk = `${nr},${nc}`;
      if (visited.has(nk)) continue;

      const neighbour = board.getTile(nr, nc);
      if (!neighbour) continue;

      // Frozen tiles with hp > 1 cannot be matched yet – only the second
      // hit cracks them.  But we still treat them as members so the group
      // can be returned; the matcher later decrements hp.
      if (neighbour.special === TILE_SPECIAL.FROZEN && neighbour.hp > 1) {
        continue;
      }

      if (colourMatch(neighbour, colour)) {
        visited.add(nk);
        queue.push([nr, nc]);
        group.push(neighbour);
      }
    }
  }

  return group;
}

/**
 * Scan the entire board and return all match groups (connected same-colour
 * groups of ≥ 3 tiles).
 *
 * @param {import('./Board').Board} board
 * @returns {import('./Tile').Tile[][]} array of match groups.
 */
export function findMatches(board) {
  const visited = new Set();
  const allGroups = [];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const key = `${r},${c}`;
      if (visited.has(key)) continue;

      const tile = board.getTile(r, c);
      if (!tile) continue;

      // Determine the effective colour for this group.  If the starting
      // tile is rainbow, group it under its own type so it can bridge.
      const colour = tile.type;

      const group = floodFill(board, r, c, visited, colour);
      if (group.length >= MATCH_THRESHOLD) {
        allGroups.push(group);
      }
    }
  }

  return allGroups;
}

/**
 * Return the longest single match chain (by tile count).
 *
 * @param {import('./Tile').Tile[][]} matches – result from `findMatches`.
 * @returns {import('./Tile').Tile[]}
 */
export function getLongestChain(matches) {
  if (!matches || matches.length === 0) return [];
  return matches.reduce((longest, group) =>
    group.length > longest.length ? group : longest,
  );
}

/**
 * Check whether there is at least one valid match on the board (used to
 * detect deadlock / stalemate).
 *
 * @param {import('./Board').Board} board
 * @returns {boolean}
 */
export function hasValidMove(board) {
  // Quick path: if direct matches exist, we're good.
  if (findMatches(board).length > 0) return true;

  // Otherwise, perform a brute-force swap check for each adjacent pair.
  // This is O(rows × cols) swaps × board scans; on a 7×9 grid it's
  // comfortably fast.
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const nr = r + dr;
        const nc = c + dc;
        const tileA = board.getTile(r, c);
        const tileB = board.getTile(nr, nc);
        if (!tileA || !tileB) continue;
        if (tileA.type === tileB.type) continue;

        // --- Simulate swap ---
        // Store types so we can swap back instantly.
        const typeA = tileA.type;
        const specialA = tileA.special;
        const typeB = tileB.type;
        const specialB = tileB.special;

        // Swap in-place (mutates board, but we revert).
        tileA.type = typeB;
        tileA.special = specialB;
        tileB.type = typeA;
        tileB.special = specialA;

        const hasMatch = findMatches(board).length > 0;

        // Revert
        tileA.type = typeA;
        tileA.special = specialA;
        tileB.type = typeB;
        tileB.special = specialB;

        if (hasMatch) return true;
      }
    }
  }

  return false;
}

/**
 * Check whether there is at least one valid connect-path on the board.
 * Unlike hasValidMove (which checks swap-based matches), this checks if
 * any 3+ same-type tiles are orthogonally connected in a line — the
 * actual mechanic of this connect-path puzzle game.
 *
 * @param {import('./Board').Board} board
 * @returns {boolean}
 */
export function hasValidConnectPath(board) {
  const visited = new Set();

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const key = `${r},${c}`;
      if (visited.has(key)) continue;

      const tile = board.getTile(r, c);
      if (!tile) continue;

      // BFS from this tile — count how many same-type tiles are connected
      const type = tile.type;
      let count = 0;
      const queue = [[r, c]];
      visited.add(key);

      while (queue.length > 0) {
        const [qr, qc] = queue.shift();
        count++;

        if (count >= MATCH_THRESHOLD) return true; // early exit

        for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nr = qr + dr;
          const nc = qc + dc;
          const nk = `${nr},${nc}`;
          if (visited.has(nk)) continue;

          const neighbor = board.getTile(nr, nc);
          if (neighbor && (neighbor.type === type || neighbor.special === TILE_SPECIAL.RAINBOW)) {
            visited.add(nk);
            queue.push([nr, nc]);
          }
        }
      }
    }
  }
  return false;
}
