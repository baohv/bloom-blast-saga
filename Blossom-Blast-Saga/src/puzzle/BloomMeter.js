/**
 * BloomMeter – the flower-power fill gauge for Blossom Blast Saga.
 *
 * Every match contributes fill (proportional to chain length) toward a
 * target capacity.  Once the meter is full it "blooms" – the gauge resets to
 * zero and the caller receives a `'bloom'` event so they can trigger a
 * special power-up / bonus round.
 *
 * Usage:
 * ```js
 * const meter = new BloomMeter(20);
 * const event = meter.addFill(5);   // → null (or 'bloom' when full)
 * meter.reset();
 * ```
 *
 * @module BloomMeter
 */

/** Default fill capacity when none is provided. */
const DEFAULT_CAPACITY = 20;

export class BloomMeter {
  /**
   * @param {number} [capacity=20] – fill required to trigger a bloom.
   */
  constructor(capacity = DEFAULT_CAPACITY) {
    /** @type {number} */
    this.capacity = capacity;
    /** @private */
    this.fill = 0;
  }

  /**
   * Add fill points to the meter.
   *
   * @param {number} amount – positive integer (can be zero; negative is
   *                          clamped to zero).
   * @returns {string|null} `'bloom'` if the meter became full (resets to
   *                        zero), otherwise `null`.
   */
  addFill(amount) {
    if (amount <= 0) return null;

    this.fill = Math.min(this.fill + amount, this.capacity);

    if (this.fill >= this.capacity) {
      this.fill = 0;
      return 'bloom';
    }

    return null;
  }

  /**
   * Manually reset the meter back to zero (e.g. on level start or after
   * a special power-up is consumed).
   */
  reset() {
    this.fill = 0;
  }

  /**
   * Current fill level.
   * @returns {number}
   */
  getFill() {
    return this.fill;
  }

  /**
   * Normalised progress toward bloom (0 … 1).
   * @returns {number}
   */
  getProgress() {
    if (this.capacity <= 0) return 1;
    return Math.min(this.fill / this.capacity, 1);
  }
}
