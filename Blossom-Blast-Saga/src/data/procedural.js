/**
 * Procedural level generation — generates endless levels and daily challenge seeds.
 *
 * Endless mode: levels 121+ are generated at runtime with increasing difficulty.
 * Daily challenges: a fixed seed produces the same level for everyone on a given day.
 *
 * @module procedural
 */

/** @typedef {import('./levels.js').LevelDef} LevelDef */

/**
 * Seeded pseudo-random number generator (Mulberry32).
 * Deterministic — same seed → same sequence. Used for daily challenges.
 */
class SeededRng {
  constructor(seed) {
    this.state = seed | 0;
  }
  next() {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}

/**
 * Generate an endless level.
 * @param {number} levelNum — Level ID (121+)
 * @param {number} [difficulty] — 0-10 override; defaults to scaled by levelNum
 * @returns {LevelDef}
 */
export function generateEndlessLevel(levelNum, difficulty) {
  const baseId = levelNum || 121;
  const wave = Math.floor((baseId - 121) / 10); // 0, 1, 2, ...
  const diff = difficulty !== undefined ? difficulty : Math.min(10, wave);

  // Scale parameters by difficulty
  const flowerCount = Math.min(3 + Math.floor(diff / 2), 6);
  const typePool = FLOWER_POOLS[flowerCount] || FLOWER_POOLS[6];
  const moves = Math.max(7, 20 - Math.floor(diff * 1.3));
  const scoreMult = 1000 + diff * 1500;
  const targetValue = Math.floor(scoreMult * (0.8 + Math.random() * 0.4));

  // Every 5th level is a boss level
  const isBoss = (baseId % 5 === 0);
  const targetType = isBoss || baseId % 3 === 0 ? 'clearFlowers' : 'score';

  // Rotate seasons
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  const season = seasons[baseId % 4];

  const special = [];
  if (isBoss) {
    special.push('boss');
    const bossFlower = typePool[baseId % typePool.length];
    special.push(`clear:${bossFlower}`);
  }

  return {
    id: baseId,
    moves,
    targetType,
    targetValue: isBoss ? Math.floor(5 + diff * 3) : targetValue,
    flowers: [...typePool],
    board: null,
    season,
    special,
  };
}

/**
 * Generate a daily challenge level.
 * Same seed (date) → same level for everyone on that day.
 * @param {string} [dateStr] — 'YYYY-MM-DD', defaults to today
 * @returns {LevelDef}
 */
export function generateDailyChallenge(dateStr) {
  const today = dateStr || new Date().toISOString().slice(0, 10);
  const seed = dateToSeed(today);
  const rng = new SeededRng(seed);

  const difficulty = Math.floor(rng.next() * 7) + 3; // 3-9
  const flowerCount = Math.min(3 + Math.floor(difficulty / 3), 6);
  const typePool = FLOWER_POOLS[flowerCount] || FLOWER_POOLS[6];
  const moves = Math.max(8, 22 - Math.floor(difficulty * 1.5));
  const targetValue = Math.floor((2000 + difficulty * 2000) * (0.8 + rng.next() * 0.4));
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  const season = seasons[Math.floor(rng.next() * 4)];

  return {
    id: 0, // daily challenges use id=0 (renderer special-cases this)
    moves,
    targetType: rng.next() > 0.5 ? 'score' : 'clearFlowers',
    targetValue: Math.floor(targetValue),
    flowers: [...typePool],
    board: null,
    season,
    special: ['daily'],
  };
}

/** Flower pools by count. */
const FLOWER_POOLS = {
  3: ['rose', 'tulip', 'daisy'],
  4: ['rose', 'tulip', 'daisy', 'lily'],
  5: ['rose', 'tulip', 'daisy', 'lily', 'orchid'],
  6: ['rose', 'tulip', 'daisy', 'lily', 'orchid', 'violet'],
};

/** Convert a YYYY-MM-DD date string to a numeric seed. */
function dateToSeed(dateStr) {
  const parts = dateStr.split('-').map(Number);
  return parts[0] * 10000 + parts[1] * 100 + parts[2];
}

/**
 * Check if a level id corresponds to an endless level.
 * @param {number} id
 * @returns {boolean}
 */
export function isEndlessLevel(id) {
  return id >= 121;
}

/**
 * Check if a level id corresponds to a daily challenge.
 * @param {number} id
 * @returns {boolean}
 */
export function isDailyChallenge(id) {
  return id === 0;
}
