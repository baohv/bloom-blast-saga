/**
 * 30 Spring world level definitions for Blossom Blast Saga.
 *
 * Each level configures moves, target type/value, available flower types,
 * and optional special conditions (boss levels, clear-target flowers).
 *
 * Difficulty progression:
 *   Levels  1–5  Tutorial / Easy   (20 moves, 500–1500 score, 3 flower types)
 *   Levels  6–15 Core              (15–20 moves, 2000–7000 score, 4 flower types)
 *   Levels 16–25 Challenging       (10–15 moves, 7500–21000 score, 5 flower types)
 *   Levels 26–30 Expert            (8–10 moves, 22000–35000 score, 6 flower types)
 *
 * Boss levels (10, 20, 30) combine a score target with a flower-clearing target.
 * `board: null` means procedurally fill; a 2-D array can be provided for
 * hand-crafted boards.
 *
 * @module levels
 */

/** @typedef {Object} LevelDef
 * @property {number}  id             Unique level number (1-30)
 * @property {number}  moves          Moves given to complete the level
 * @property {'score'|'clearFlowers'} targetType
 * @property {number}  targetValue    Score threshold or flower count to clear
 * @property {string[]} flowers       Allowed flower type names
 * @property {string}  season         Season theme ('spring')
 * @property {string[]} [special]     Modifiers: 'tutorial', 'boss', 'clear:<type>'
 */

// ── Flower type name pools by tier ────────────────────────────────────

const TIER1_FLOWERS = ['rose', 'tulip', 'daisy'];
const TIER2_FLOWERS = ['rose', 'tulip', 'daisy', 'lily'];
const TIER3_FLOWERS = ['rose', 'tulip', 'daisy', 'lily'];
const TIER4_FLOWERS = ['rose', 'tulip', 'daisy', 'lily', 'orchid'];
const TIER5_FLOWERS = ['rose', 'tulip', 'daisy', 'lily', 'orchid'];
const TIER6_FLOWERS = ['rose', 'tulip', 'daisy', 'lily', 'orchid', 'violet'];

/** @type {LevelDef[]} */
export const levels = [
  // ═══════════════════════════════════════════════════════════════════
  // TIER 1 – Tutorial / Easy  (levels 1-5)
  // 20 moves, 500-1500 score, 3 flower types
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 1,
    moves: 20,
    targetType: 'score',
    targetValue: 500,
    flowers: [...TIER1_FLOWERS],
    board: null,
    season: 'spring',
    special: ['tutorial']
  },
  {
    id: 2,
    moves: 20,
    targetType: 'score',
    targetValue: 800,
    flowers: [...TIER1_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 3,
    moves: 20,
    targetType: 'score',
    targetValue: 1000,
    flowers: [...TIER1_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 4,
    moves: 20,
    targetType: 'score',
    targetValue: 1200,
    flowers: [...TIER1_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 5,
    moves: 20,
    targetType: 'score',
    targetValue: 1500,
    flowers: [...TIER1_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },

  // ═══════════════════════════════════════════════════════════════════
  // TIER 2 – Core  (levels 6-15)
  // 18-20 moves, 2000-4000 score, 4 flower types
  // Levels 8, 10 have clear-target variants; level 10 is boss
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 6,
    moves: 20,
    targetType: 'score',
    targetValue: 2000,
    flowers: [...TIER2_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 7,
    moves: 19,
    targetType: 'score',
    targetValue: 2500,
    flowers: [...TIER2_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 8,
    moves: 19,
    targetType: 'clearFlowers',
    targetValue: 25,
    flowers: [...TIER2_FLOWERS],
    board: null,
    season: 'spring',
    special: ['clear:rose']
  },
  {
    id: 9,
    moves: 18,
    targetType: 'score',
    targetValue: 3500,
    flowers: [...TIER3_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 10,
    moves: 20,
    targetType: 'clearFlowers',
    targetValue: 25,
    flowers: [...TIER3_FLOWERS],
    board: null,
    season: 'spring',
    special: ['boss', 'clear:lily']
  },

  // ═══════════════════════════════════════════════════════════════════
  // TIER 3 – Core Plus  (levels 11-15)
  // 15-18 moves, 4000-7000 score, 4 flower types
  // Level 14 introduces flower-clear with a different target type
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 11,
    moves: 18,
    targetType: 'score',
    targetValue: 4000,
    flowers: [...TIER3_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 12,
    moves: 17,
    targetType: 'score',
    targetValue: 4500,
    flowers: [...TIER3_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 13,
    moves: 17,
    targetType: 'score',
    targetValue: 5000,
    flowers: [...TIER3_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 14,
    moves: 16,
    targetType: 'clearFlowers',
    targetValue: 30,
    flowers: [...TIER3_FLOWERS],
    board: null,
    season: 'spring',
    special: ['clear:daisy']
  },
  {
    id: 15,
    moves: 15,
    targetType: 'score',
    targetValue: 7000,
    flowers: [...TIER3_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },

  // ═══════════════════════════════════════════════════════════════════
  // TIER 4 – Challenging  (levels 16-20)
  // 12-15 moves, 7000-12000 score, 5 flower types
  // Level 20 is boss (clear lily tiles + high score)
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 16,
    moves: 15,
    targetType: 'score',
    targetValue: 7500,
    flowers: [...TIER4_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 17,
    moves: 14,
    targetType: 'score',
    targetValue: 8500,
    flowers: [...TIER4_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 18,
    moves: 14,
    targetType: 'score',
    targetValue: 9500,
    flowers: [...TIER4_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 19,
    moves: 13,
    targetType: 'clearFlowers',
    targetValue: 40,
    flowers: [...TIER4_FLOWERS],
    board: null,
    season: 'spring',
    special: ['clear:orchid']
  },
  {
    id: 20,
    moves: 12,
    targetType: 'score',
    targetValue: 12000,
    flowers: [...TIER4_FLOWERS],
    board: null,
    season: 'spring',
    special: ['boss', 'clear:lily']
  },

  // ═══════════════════════════════════════════════════════════════════
  // TIER 5 – Hard  (levels 21-25)
  // 10-12 moves, 12000-21000 score, 5 flower types
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 21,
    moves: 12,
    targetType: 'score',
    targetValue: 13000,
    flowers: [...TIER5_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 22,
    moves: 12,
    targetType: 'score',
    targetValue: 15000,
    flowers: [...TIER5_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 23,
    moves: 11,
    targetType: 'clearFlowers',
    targetValue: 45,
    flowers: [...TIER5_FLOWERS],
    board: null,
    season: 'spring',
    special: ['clear:rose']
  },
  {
    id: 24,
    moves: 11,
    targetType: 'score',
    targetValue: 19000,
    flowers: [...TIER5_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 25,
    moves: 10,
    targetType: 'score',
    targetValue: 21000,
    flowers: [...TIER5_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },

  // ═══════════════════════════════════════════════════════════════════
  // TIER 6 – Expert  (levels 26-30)
  // 8-10 moves, 22000-35000 score, all 6 flower types
  // Level 30 is final boss (clear orchid + extreme score)
  // ═══════════════════════════════════════════════════════════════════
  {
    id: 26,
    moves: 10,
    targetType: 'score',
    targetValue: 22000,
    flowers: [...TIER6_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 27,
    moves: 10,
    targetType: 'clearFlowers',
    targetValue: 55,
    flowers: [...TIER6_FLOWERS],
    board: null,
    season: 'spring',
    special: ['clear:daisy']
  },
  {
    id: 28,
    moves: 9,
    targetType: 'score',
    targetValue: 29000,
    flowers: [...TIER6_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 29,
    moves: 9,
    targetType: 'score',
    targetValue: 32000,
    flowers: [...TIER6_FLOWERS],
    board: null,
    season: 'spring',
    special: []
  },
  {
    id: 30,
    moves: 8,
    targetType: 'score',
    targetValue: 35000,
    flowers: [...TIER6_FLOWERS],
    board: null,
    season: 'spring',
    special: ['boss', 'clear:orchid']
  }
];

/**
 * Look up a level definition by its id.
 * @param {number} id
 * @returns {LevelDef|undefined}
 */
export function getLevelById(id) {
  return levels.find(l => l.id === id);
}

/**
 * Return the total number of levels defined.
 * @returns {number}
 */
export function getLevelCount() {
  return levels.length;
}

/**
 * Return the first uncompleted level, or the last level if all are beaten.
 * @param {Object<string, number>} progress - Map of levelId string → star rating
 * @returns {LevelDef}
 */
export function getNextUnplayedLevel(progress) {
  if (!progress) return levels[0];
  for (const level of levels) {
    const stars = progress[String(level.id)] || 0;
    if (stars === 0) return level;
  }
  return levels[levels.length - 1];
}

/**
 * Legacy alias for backward compatibility with existing scene imports.
 * @deprecated Use `levels` directly.
 */
export const springLevels = levels;

/**
 * Legacy alias for backward compatibility.
 * @deprecated Use getLevelById.
 */
export const getLevel = getLevelById;
