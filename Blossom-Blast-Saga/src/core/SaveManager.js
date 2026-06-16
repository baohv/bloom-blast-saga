const STORAGE_KEY = 'bloom_blast_save';

const DEFAULTS = {
  progress: {},
  coins: 0,
  settings: {
    sfx: 0.8,
    music: 0.5
  }
};

class SaveManager {
  constructor() {
    this._data = null; // lazily loaded
  }

  /** Ensure data is loaded from localStorage. */
  _ensureLoaded() {
    if (this._data) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this._data = this._mergeDefaults(parsed);
      } else {
        this._data = this._deepClone(DEFAULTS);
      }
    } catch (e) {
      console.warn('[SaveManager] Failed to load save data, using defaults:', e);
      this._data = this._deepClone(DEFAULTS);
    }
  }

  /** Deep-merge loaded data so missing fields get defaults. */
  _mergeDefaults(parsed) {
    const merged = this._deepClone(DEFAULTS);
    if (typeof parsed === 'object' && parsed !== null) {
      if (parsed.progress && typeof parsed.progress === 'object') {
        merged.progress = { ...parsed.progress };
      }
      if (typeof parsed.coins === 'number') {
        merged.coins = parsed.coins;
      }
      if (parsed.settings && typeof parsed.settings === 'object') {
        merged.settings = { ...merged.settings, ...parsed.settings };
      }
    }
    return merged;
  }

  _deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /** Persist current data to localStorage. */
  save() {
    this._ensureLoaded();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._data));
    } catch (e) {
      console.warn('[SaveManager] Failed to save:', e);
    }
  }

  /**
   * Get the star rating for a given level.
   * @param {number} level
   * @returns {number} 0 if no record
   */
  getLevelStars(level) {
    this._ensureLoaded();
    return this._data.progress[level] || 0;
  }

  /**
   * Set the star rating for a level (only updates if higher than current).
   * @param {number} level
   * @param {number} stars
   */
  setLevelStars(level, stars) {
    this._ensureLoaded();
    stars = Math.max(0, Math.min(3, Math.round(stars)));
    const key = String(level);
    const current = this._data.progress[key] || 0;
    if (stars > current) {
      this._data.progress[key] = stars;
      this.save();
    }
  }

  /**
   * Get a user setting value.
   * @param {string} key
   * @returns {number}
   */
  getSetting(key) {
    this._ensureLoaded();
    const val = this._data.settings[key];
    return val !== undefined ? val : DEFAULTS.settings[key];
  }

  /**
   * Set a user setting value and persist.
   * @param {string} key
   * @param {number} val
   */
  setSetting(key, val) {
    this._ensureLoaded();
    this._data.settings[key] = val;
    this.save();
  }

  /**
   * Get the current coin balance.
   * @returns {number}
   */
  getCoins() {
    this._ensureLoaded();
    return this._data.coins;
  }

  /**
   * Add coins (positive) or subtract (negative). Clamps to 0.
   * @param {number} amount
   */
  addCoins(amount) {
    this._ensureLoaded();
    if (typeof amount !== 'number' || isNaN(amount)) return;
    this._data.coins = Math.max(0, this._data.coins + Math.round(amount));
    this.save();
  }

  /**
   * Get the full progress map (levelId string -> stars number).
   * @returns {Object<string, number>}
   */
  getProgress() {
    this._ensureLoaded();
    return { ...this._data.progress };
  }

  /**
   * Reset all save data to defaults.
   */
  reset() {
    this._data = this._deepClone(DEFAULTS);
    this.save();
  }
}

export const save = new SaveManager();
