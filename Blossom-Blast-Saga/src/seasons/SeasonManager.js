import { SpringRules } from './SpringRules.js';
import { SummerRules } from './SummerRules.js';
import { AutumnRules } from './AutumnRules.js';
import { WinterRules } from './WinterRules.js';

/**
 * SeasonManager — dispatches seasonal rule plugins per world.
 * Strategy pattern: each season implements { applyMove, onBloom, getModifiers }.
 * Adding a new season = add a file + register it in the map. No if/else chains.
 */
export class SeasonManager {
  constructor() {
    this.rules = {
      spring: SpringRules,
      summer: SummerRules,
      autumn: AutumnRules,
      winter: WinterRules,
    };
    this.currentSeason = 'spring';
  }

  /** Switch to a named season (case-insensitive, fallback to spring). */
  setSeason(season) {
    const key = (season || '').toLowerCase();
    this.currentSeason = this.rules[key] ? key : 'spring';
  }

  /** @returns {Object} The current season's ruleset. */
  getRules() {
    return this.rules[this.currentSeason];
  }

  /** Delegate to the active season's applyMove. */
  applyMove(board, matchedTiles) {
    const rules = this.getRules();
    if (rules?.applyMove) {
      rules.applyMove(board, matchedTiles);
    }
  }

  /** Delegate to the active season's onBloom. */
  onBloom(board) {
    const rules = this.getRules();
    if (rules?.onBloom) {
      rules.onBloom(board);
    }
  }

  /** Return the active season's modifier table. */
  getModifiers() {
    return this.getRules()?.getModifiers?.() ?? {};
  }

  /** Register or override a season rule plugin at runtime. */
  register(name, ruleset) {
    this.rules[(name || '').toLowerCase()] = ruleset;
  }
}
