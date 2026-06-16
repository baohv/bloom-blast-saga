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
  },
  // ═══════════════════════════════════════════════════════════════════
  // SUMMER WORLD  (levels 31-60)
  // Sun-charged tiles: double points when matched
  // ═══════════════════════════════════════════════════════════════════

  // Tier S1 – Summer intro  (levels 31-35) — 18-20 moves, 4000-8000 score, 4 types
  { id: 31, moves: 20, targetType: 'score', targetValue: 4000, flowers: [...TIER2_FLOWERS], season: 'summer', special: ['tutorial'] },
  { id: 32, moves: 20, targetType: 'score', targetValue: 5000, flowers: [...TIER3_FLOWERS], season: 'summer', special: [] },
  { id: 33, moves: 19, targetType: 'score', targetValue: 6000, flowers: [...TIER3_FLOWERS], season: 'summer', special: [] },
  { id: 34, moves: 19, targetType: 'clearFlowers', targetValue: 30, flowers: [...TIER3_FLOWERS], season: 'summer', special: ['clear:lily'] },
  { id: 35, moves: 18, targetType: 'score', targetValue: 8000, flowers: [...TIER3_FLOWERS], season: 'summer', special: [] },

  // Tier S2 – Summer core  (levels 36-45) — 15-18 moves, 8000-15000 score, 4-5 types
  { id: 36, moves: 18, targetType: 'score', targetValue: 8000, flowers: [...TIER3_FLOWERS], season: 'summer', special: [] },
  { id: 37, moves: 17, targetType: 'clearFlowers', targetValue: 35, flowers: [...TIER3_FLOWERS], season: 'summer', special: ['clear:rose'] },
  { id: 38, moves: 17, targetType: 'score', targetValue: 10000, flowers: [...TIER4_FLOWERS], season: 'summer', special: [] },
  { id: 39, moves: 16, targetType: 'score', targetValue: 11000, flowers: [...TIER4_FLOWERS], season: 'summer', special: [] },
  { id: 40, moves: 16, targetType: 'clearFlowers', targetValue: 40, flowers: [...TIER4_FLOWERS], season: 'summer', special: ['boss', 'clear:orchid'] },
  { id: 41, moves: 16, targetType: 'score', targetValue: 12000, flowers: [...TIER4_FLOWERS], season: 'summer', special: [] },
  { id: 42, moves: 15, targetType: 'score', targetValue: 13000, flowers: [...TIER4_FLOWERS], season: 'summer', special: [] },
  { id: 43, moves: 15, targetType: 'clearFlowers', targetValue: 45, flowers: [...TIER4_FLOWERS], season: 'summer', special: ['clear:daisy'] },
  { id: 44, moves: 15, targetType: 'score', targetValue: 14000, flowers: [...TIER4_FLOWERS], season: 'summer', special: [] },
  { id: 45, moves: 14, targetType: 'score', targetValue: 15000, flowers: [...TIER4_FLOWERS], season: 'summer', special: [] },

  // Tier S3 – Summer expert  (levels 46-55) — 10-14 moves, 15000-28000 score, 5 types
  { id: 46, moves: 14, targetType: 'score', targetValue: 16000, flowers: [...TIER5_FLOWERS], season: 'summer', special: [] },
  { id: 47, moves: 14, targetType: 'clearFlowers', targetValue: 50, flowers: [...TIER5_FLOWERS], season: 'summer', special: ['clear:orchid'] },
  { id: 48, moves: 13, targetType: 'score', targetValue: 18000, flowers: [...TIER5_FLOWERS], season: 'summer', special: [] },
  { id: 49, moves: 13, targetType: 'score', targetValue: 20000, flowers: [...TIER5_FLOWERS], season: 'summer', special: [] },
  { id: 50, moves: 12, targetType: 'clearFlowers', targetValue: 55, flowers: [...TIER5_FLOWERS], season: 'summer', special: ['boss', 'clear:lily'] },
  { id: 51, moves: 12, targetType: 'score', targetValue: 22000, flowers: [...TIER5_FLOWERS], season: 'summer', special: [] },
  { id: 52, moves: 12, targetType: 'score', targetValue: 24000, flowers: [...TIER5_FLOWERS], season: 'summer', special: [] },
  { id: 53, moves: 11, targetType: 'clearFlowers', targetValue: 60, flowers: [...TIER5_FLOWERS], season: 'summer', special: ['clear:rose'] },
  { id: 54, moves: 11, targetType: 'score', targetValue: 26000, flowers: [...TIER5_FLOWERS], season: 'summer', special: [] },
  { id: 55, moves: 10, targetType: 'score', targetValue: 28000, flowers: [...TIER5_FLOWERS], season: 'summer', special: [] },

  // Tier S4 – Summer mastery  (levels 56-60) — 8-10 moves, 28000-40000 score, 6 types
  { id: 56, moves: 10, targetType: 'score', targetValue: 28000, flowers: [...TIER6_FLOWERS], season: 'summer', special: [] },
  { id: 57, moves: 10, targetType: 'clearFlowers', targetValue: 65, flowers: [...TIER6_FLOWERS], season: 'summer', special: ['clear:orchid'] },
  { id: 58, moves: 9, targetType: 'score', targetValue: 32000, flowers: [...TIER6_FLOWERS], season: 'summer', special: [] },
  { id: 59, moves: 9, targetType: 'score', targetValue: 36000, flowers: [...TIER6_FLOWERS], season: 'summer', special: [] },
  { id: 60, moves: 8, targetType: 'score', targetValue: 40000, flowers: [...TIER6_FLOWERS], season: 'summer', special: ['boss', 'clear:tulip'] },

  // ═══════════════════════════════════════════════════════════════════
  // AUTUMN WORLD  (levels 61-90)
  // Drifting leaves cover tiles — peel to reveal
  // ═══════════════════════════════════════════════════════════════════

  // Tier A1 – Autumn intro  (levels 61-65) — 17-20 moves, 5000-10000 score, 4 types
  { id: 61, moves: 20, targetType: 'score', targetValue: 5000, flowers: [...TIER3_FLOWERS], season: 'autumn', special: ['tutorial'] },
  { id: 62, moves: 19, targetType: 'score', targetValue: 6000, flowers: [...TIER3_FLOWERS], season: 'autumn', special: [] },
  { id: 63, moves: 19, targetType: 'score', targetValue: 7000, flowers: [...TIER3_FLOWERS], season: 'autumn', special: [] },
  { id: 64, moves: 18, targetType: 'clearFlowers', targetValue: 35, flowers: [...TIER3_FLOWERS], season: 'autumn', special: ['clear:daisy'] },
  { id: 65, moves: 17, targetType: 'score', targetValue: 10000, flowers: [...TIER3_FLOWERS], season: 'autumn', special: [] },

  // Tier A2 – Autumn core  (levels 66-75) — 14-17 moves, 10000-20000 score, 4-5 types
  { id: 66, moves: 17, targetType: 'score', targetValue: 10000, flowers: [...TIER4_FLOWERS], season: 'autumn', special: [] },
  { id: 67, moves: 16, targetType: 'clearFlowers', targetValue: 40, flowers: [...TIER4_FLOWERS], season: 'autumn', special: ['clear:lily'] },
  { id: 68, moves: 16, targetType: 'score', targetValue: 12000, flowers: [...TIER4_FLOWERS], season: 'autumn', special: [] },
  { id: 69, moves: 15, targetType: 'score', targetValue: 14000, flowers: [...TIER4_FLOWERS], season: 'autumn', special: [] },
  { id: 70, moves: 15, targetType: 'clearFlowers', targetValue: 45, flowers: [...TIER4_FLOWERS], season: 'autumn', special: ['boss', 'clear:orchid'] },
  { id: 71, moves: 15, targetType: 'score', targetValue: 15000, flowers: [...TIER4_FLOWERS], season: 'autumn', special: [] },
  { id: 72, moves: 14, targetType: 'score', targetValue: 16000, flowers: [...TIER4_FLOWERS], season: 'autumn', special: [] },
  { id: 73, moves: 14, targetType: 'clearFlowers', targetValue: 50, flowers: [...TIER4_FLOWERS], season: 'autumn', special: ['clear:rose'] },
  { id: 74, moves: 14, targetType: 'score', targetValue: 18000, flowers: [...TIER4_FLOWERS], season: 'autumn', special: [] },
  { id: 75, moves: 14, targetType: 'score', targetValue: 20000, flowers: [...TIER4_FLOWERS], season: 'autumn', special: [] },

  // Tier A3 – Autumn expert  (levels 76-85) — 10-13 moves, 20000-35000 score, 5 types
  { id: 76, moves: 13, targetType: 'score', targetValue: 20000, flowers: [...TIER5_FLOWERS], season: 'autumn', special: [] },
  { id: 77, moves: 13, targetType: 'clearFlowers', targetValue: 55, flowers: [...TIER5_FLOWERS], season: 'autumn', special: ['clear:daisy'] },
  { id: 78, moves: 12, targetType: 'score', targetValue: 23000, flowers: [...TIER5_FLOWERS], season: 'autumn', special: [] },
  { id: 79, moves: 12, targetType: 'score', targetValue: 26000, flowers: [...TIER5_FLOWERS], season: 'autumn', special: [] },
  { id: 80, moves: 12, targetType: 'clearFlowers', targetValue: 60, flowers: [...TIER5_FLOWERS], season: 'autumn', special: ['boss', 'clear:lily'] },
  { id: 81, moves: 11, targetType: 'score', targetValue: 28000, flowers: [...TIER5_FLOWERS], season: 'autumn', special: [] },
  { id: 82, moves: 11, targetType: 'score', targetValue: 30000, flowers: [...TIER5_FLOWERS], season: 'autumn', special: [] },
  { id: 83, moves: 11, targetType: 'clearFlowers', targetValue: 65, flowers: [...TIER5_FLOWERS], season: 'autumn', special: ['clear:orchid'] },
  { id: 84, moves: 10, targetType: 'score', targetValue: 32000, flowers: [...TIER5_FLOWERS], season: 'autumn', special: [] },
  { id: 85, moves: 10, targetType: 'score', targetValue: 35000, flowers: [...TIER5_FLOWERS], season: 'autumn', special: [] },

  // Tier A4 – Autumn mastery  (levels 86-90) — 8-10 moves, 35000-50000 score, 6 types
  { id: 86, moves: 10, targetType: 'score', targetValue: 35000, flowers: [...TIER6_FLOWERS], season: 'autumn', special: [] },
  { id: 87, moves: 10, targetType: 'clearFlowers', targetValue: 70, flowers: [...TIER6_FLOWERS], season: 'autumn', special: ['clear:tulip'] },
  { id: 88, moves: 9, targetType: 'score', targetValue: 40000, flowers: [...TIER6_FLOWERS], season: 'autumn', special: [] },
  { id: 89, moves: 9, targetType: 'score', targetValue: 45000, flowers: [...TIER6_FLOWERS], season: 'autumn', special: [] },
  { id: 90, moves: 8, targetType: 'score', targetValue: 50000, flowers: [...TIER6_FLOWERS], season: 'autumn', special: ['boss', 'clear:daisy'] },

  // ═══════════════════════════════════════════════════════════════════
  // WINTER WORLD  (levels 91-120)
  // Frozen tiles require 2 matches to thaw
  // ═══════════════════════════════════════════════════════════════════

  // Tier W1 – Winter intro  (levels 91-95) — 18-20 moves, 6000-12000 score, 4 types
  { id: 91, moves: 20, targetType: 'score', targetValue: 6000, flowers: [...TIER3_FLOWERS], season: 'winter', special: ['tutorial'] },
  { id: 92, moves: 19, targetType: 'score', targetValue: 8000, flowers: [...TIER3_FLOWERS], season: 'winter', special: [] },
  { id: 93, moves: 19, targetType: 'score', targetValue: 9000, flowers: [...TIER3_FLOWERS], season: 'winter', special: [] },
  { id: 94, moves: 18, targetType: 'clearFlowers', targetValue: 35, flowers: [...TIER3_FLOWERS], season: 'winter', special: ['clear:lily'] },
  { id: 95, moves: 18, targetType: 'score', targetValue: 12000, flowers: [...TIER3_FLOWERS], season: 'winter', special: [] },

  // Tier W2 – Winter core  (levels 96-105) — 14-17 moves, 12000-25000 score, 4-5 types
  { id: 96, moves: 17, targetType: 'score', targetValue: 12000, flowers: [...TIER4_FLOWERS], season: 'winter', special: [] },
  { id: 97, moves: 16, targetType: 'clearFlowers', targetValue: 40, flowers: [...TIER4_FLOWERS], season: 'winter', special: ['clear:rose'] },
  { id: 98, moves: 16, targetType: 'score', targetValue: 15000, flowers: [...TIER4_FLOWERS], season: 'winter', special: [] },
  { id: 99, moves: 15, targetType: 'score', targetValue: 18000, flowers: [...TIER4_FLOWERS], season: 'winter', special: [] },
  { id: 100, moves: 15, targetType: 'clearFlowers', targetValue: 50, flowers: [...TIER4_FLOWERS], season: 'winter', special: ['boss', 'clear:daisy'] },
  { id: 101, moves: 15, targetType: 'score', targetValue: 20000, flowers: [...TIER4_FLOWERS], season: 'winter', special: [] },
  { id: 102, moves: 14, targetType: 'score', targetValue: 22000, flowers: [...TIER4_FLOWERS], season: 'winter', special: [] },
  { id: 103, moves: 14, targetType: 'clearFlowers', targetValue: 55, flowers: [...TIER4_FLOWERS], season: 'winter', special: ['clear:orchid'] },
  { id: 104, moves: 14, targetType: 'score', targetValue: 24000, flowers: [...TIER4_FLOWERS], season: 'winter', special: [] },
  { id: 105, moves: 14, targetType: 'score', targetValue: 25000, flowers: [...TIER5_FLOWERS], season: 'winter', special: [] },

  // Tier W3 – Winter expert  (levels 106-115) — 10-13 moves, 25000-45000 score, 5 types
  { id: 106, moves: 13, targetType: 'score', targetValue: 25000, flowers: [...TIER5_FLOWERS], season: 'winter', special: [] },
  { id: 107, moves: 13, targetType: 'clearFlowers', targetValue: 60, flowers: [...TIER5_FLOWERS], season: 'winter', special: ['clear:daisy'] },
  { id: 108, moves: 12, targetType: 'score', targetValue: 28000, flowers: [...TIER5_FLOWERS], season: 'winter', special: [] },
  { id: 109, moves: 12, targetType: 'score', targetValue: 31000, flowers: [...TIER5_FLOWERS], season: 'winter', special: [] },
  { id: 110, moves: 12, targetType: 'clearFlowers', targetValue: 65, flowers: [...TIER5_FLOWERS], season: 'winter', special: ['boss', 'clear:orchid'] },
  { id: 111, moves: 11, targetType: 'score', targetValue: 34000, flowers: [...TIER5_FLOWERS], season: 'winter', special: [] },
  { id: 112, moves: 11, targetType: 'score', targetValue: 37000, flowers: [...TIER5_FLOWERS], season: 'winter', special: [] },
  { id: 113, moves: 11, targetType: 'clearFlowers', targetValue: 70, flowers: [...TIER5_FLOWERS], season: 'winter', special: ['clear:tulip'] },
  { id: 114, moves: 10, targetType: 'score', targetValue: 40000, flowers: [...TIER5_FLOWERS], season: 'winter', special: [] },
  { id: 115, moves: 10, targetType: 'score', targetValue: 45000, flowers: [...TIER5_FLOWERS], season: 'winter', special: [] },

  // Tier W4 – Winter mastery  (levels 116-120) — 7-9 moves, 45000-60000 score, 6 types
  { id: 116, moves: 9, targetType: 'score', targetValue: 45000, flowers: [...TIER6_FLOWERS], season: 'winter', special: [] },
  { id: 117, moves: 9, targetType: 'clearFlowers', targetValue: 75, flowers: [...TIER6_FLOWERS], season: 'winter', special: ['clear:violet'] },
  { id: 118, moves: 8, targetType: 'score', targetValue: 50000, flowers: [...TIER6_FLOWERS], season: 'winter', special: [] },
  { id: 119, moves: 8, targetType: 'score', targetValue: 55000, flowers: [...TIER6_FLOWERS], season: 'winter', special: [] },
  { id: 120, moves: 7, targetType: 'score', targetValue: 60000, flowers: [...TIER6_FLOWERS], season: 'winter', special: ['boss', 'clear:orchid'] },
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
