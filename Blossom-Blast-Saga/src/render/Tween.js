/**
 * Simple tween engine for animating numeric properties of objects.
 * Supports multiple easing functions and per-tween completion callbacks.
 */

export const EASING = {
  /** Linear interpolation */
  linear: t => t,

  /** Cubic ease-out: fast start, slow end */
  easeOutCubic: t => 1 - Math.pow(1 - t, 3),

  /** Cubic ease-in: slow start, fast end */
  easeInCubic: t => t * t * t,

  /** Ease-in-out quadratic */
  easeInOutQuad: t => {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  },

  /** Sine ease-out */
  easeOutSine: t => Math.sin((t * Math.PI) / 2),

  /** Sine ease-in */
  easeInSine: t => 1 - Math.cos((t * Math.PI) / 2),

  /** Ease-out with bounce effect at the end */
  easeOutBounce: t => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) {
      return n1 * t * t;
    } else if (t < 2 / d1) {
      return n1 * (t -= 1.5 / d1) * t + 0.75;
    } else if (t < 2.5 / d1) {
      return n1 * (t -= 2.25 / d1) * t + 0.9375;
    } else {
      return n1 * (t -= 2.625 / d1) * t + 0.984375;
    }
  },

  /** Elastic ease-out: overshoot with ringing */
  easeOutElastic: t => {
    if (t === 0 || t === 1) return t;
    const c4 = (2 * Math.PI) / 3;
    return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  },

  /** Back ease-out: overshoot slightly then settle */
  easeOutBack: t => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },

  /** Ease-in-out cubic */
  easeInOutCubic: t => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
};

class Tween {
  constructor() {
    /** @type {Array<{target:Object, start:Object, end:Object, duration:number, elapsed:number, easing:string, onComplete:Function|null}>} */
    this.tweens = [];
  }

  /**
   * Animate properties on a target object over a duration.
   * @param {Object} target - The object whose properties to animate
   * @param {Object} props - Map of property names to target values
   * @param {number} duration - Animation duration in milliseconds
   * @param {string} [easing='easeOutCubic'] - Name of the easing function
   * @param {Function|null} [onComplete=null] - Callback when animation finishes
   */
  to(target, props, duration, easing = 'easeOutCubic', onComplete = null) {
    const start = {};
    for (const key in props) {
      if (Object.prototype.hasOwnProperty.call(props, key)) {
        start[key] = target[key];
      }
    }
    this.tweens.push({
      target,
      start,
      end: { ...props },
      duration,
      elapsed: 0,
      easing,
      onComplete
    });
  }

  /**
   * Advance all active tweens by the given delta time.
   * Removes completed tweens and fires their callbacks.
   * @param {number} dt - Delta time in milliseconds
   */
  update(dt) {
    for (let i = this.tweens.length - 1; i >= 0; i--) {
      const t = this.tweens[i];
      t.elapsed += dt;
      const progress = Math.min(t.elapsed / t.duration, 1);
      const eased = EASING[t.easing](progress);

      for (const key in t.end) {
        if (Object.prototype.hasOwnProperty.call(t.end, key)) {
          const delta = t.end[key] - t.start[key];
          t.target[key] = t.start[key] + delta * eased;
        }
      }

      if (progress >= 1) {
        // Snap to exact end values
        for (const key in t.end) {
          if (Object.prototype.hasOwnProperty.call(t.end, key)) {
            t.target[key] = t.end[key];
          }
        }
        if (t.onComplete) t.onComplete();
        this.tweens.splice(i, 1);
      }
    }
  }

  /**
   * Remove all active tweens, optionally running their onComplete callbacks.
   * @param {boolean} [fireCallbacks=false] - Whether to call completion handlers
   */
  clear(fireCallbacks = false) {
    if (fireCallbacks) {
      for (const t of this.tweens) {
        if (t.onComplete) t.onComplete();
      }
    }
    this.tweens.length = 0;
  }

  /**
   * Check if any tweens are currently active.
   * @returns {boolean}
   */
  get isActive() {
    return this.tweens.length > 0;
  }
}

/** Singleton tween engine instance */
export const tween = new Tween();
export default Tween;
