/**
 * AudioManager — high-level sound controller.
 *
 * Wraps Synth and provides named sound triggers (match, chain, bloom, etc.)
 * with mute/unmute and per-type volume control.
 *
 * Usage:
 * ```js
 * import { audio } from './AudioManager.js';
 * audio.initOnInteraction();
 * audio.play('match');
 * ```
 *
 * @module AudioManager
 */

import Synth from './Synth.js';

class AudioManager {
  constructor() {
    this.synth = new Synth();
    this.muted = false;
  }

  /**
   * Initialise the Web Audio API context.
   * Must be called from a user-gesture handler (click / touchstart).
   */
  initOnInteraction() {
    this.synth.init();
  }

  /**
   * Play a sound effect by logical name.
   * @param {'match'|'chain'|'bloom'|'complete'|'fail'|'click'} type
   */
  play(type) {
    if (this.muted) return;

    const map = {
      match: 'playMatch',
      chain: 'playChain',
      bloom: 'playBloom',
      complete: 'playComplete',
      fail: 'playFail',
      click: 'playClick',
    };

    const method = map[type];
    if (method && typeof this.synth[method] === 'function') {
      this.synth[method].call(this.synth);
    }
  }

  /**
   * Set the volume for a sound category.
   * @param {'sfx'|'music'} type
   * @param {number} vol — 0.0 to 1.0
   */
  setVolume(type, vol) {
    this.synth.setVolume(type, vol);
  }

  /** Mute all sound output. */
  mute() {
    this.muted = true;
  }

  /** Unmute — restore sound output. */
  unmute() {
    this.muted = false;
  }
}

/** Singleton instance shared across the application. */
export const audio = new AudioManager();
