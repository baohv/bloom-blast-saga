const DT_CAP = 100; // ms — prevent spiral-of-death on tab-switch or stutter

/**
 * requestAnimationFrame polyfill for Node.js test environments.
 */
const _rAF = typeof requestAnimationFrame !== 'undefined'
  ? requestAnimationFrame
  : (fn) => setTimeout(() => fn(performance.now()), 16);
const _cAF = typeof cancelAnimationFrame !== 'undefined'
  ? cancelAnimationFrame
  : (id) => clearTimeout(id);

export class GameLoop {
  /**
   * @param {Object} hooks
   * @param {(dt: number) => void} hooks.update  Called with delta time in ms.
   * @param {() => void} hooks.render
   */
  constructor({ update, render }) {
    this._update = update;
    this._render = render;
    this._rafId = null;
    this._lastTime = 0;
    this.running = false;
    this._boundTick = this._tick.bind(this);
  }

  get isRunning() {
    return this.running;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._lastTime = performance.now();
    this._rafId = _rAF(this._boundTick);
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    if (this._rafId !== null) {
      _cAF(this._rafId);
      this._rafId = null;
    }
  }

  _tick(now) {
    if (!this.running) return;

    let dt = now - this._lastTime;
    this._lastTime = now;

    // Cap delta time to prevent physics blow-up after pause / tab-switch
    if (dt > DT_CAP) {
      dt = DT_CAP;
    }

    // Guard against negative dt (rare, but can happen on clock adjustments)
    if (dt < 0) {
      dt = 0;
    }

    this._update(dt);
    this._render();

    this._rafId = _rAF(this._boundTick);
  }

  /**
   * Cleanly destroy the loop. No further callbacks will fire.
   */
  destroy() {
    this.stop();
    this._update = null;
    this._render = null;
  }
}
