import { SpringRules } from './SpringRules.js';

export class SeasonManager {
  constructor() {
    this.rules = {
      spring: SpringRules,
      summer: null,  // Post-MVP
      autumn: null,  // Post-MVP
      winter: null   // Post-MVP
    };
    this.currentSeason = 'spring';
  }

  setSeason(season) {
    if (this.rules[season]) {
      this.currentSeason = season;
    }
  }

  getRules() {
    return this.rules[this.currentSeason];
  }

  applyMove(board, matchedTiles) {
    const rules = this.getRules();
    if (rules) {
      rules.applyMove(board, matchedTiles);
    }
  }

  onBloom(board) {
    const rules = this.getRules();
    if (rules) {
      rules.onBloom(board);
    }
  }

  getModifiers() {
    const rules = this.getRules();
    return rules ? rules.getModifiers() : {};
  }
}
