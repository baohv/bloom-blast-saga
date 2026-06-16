/**
 * Web Audio API procedural sound effect generator.
 * Creates sounds synthetically — no external audio files needed.
 * Lazy-initializes the AudioContext on the first user interaction.
 */

class Synth {
  constructor() {
    /** @type {AudioContext|null} */
    this.ctx = null;
    this._initialized = false;
    this.masterGain = null;
    this._volume = {
      sfx: 0.5,
      music: 0.3
    };
  }

  /**
   * Initialize the AudioContext (must be called from a user gesture handler).
   * Creates the master gain node shared by all sounds.
   * @returns {boolean} Whether initialization succeeded
   */
  init() {
    if (this._initialized) return true;

    try {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) { console.warn('[Synth] Web Audio not available'); return false; }
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this._volume.sfx;
      this.masterGain.connect(this.ctx.destination);
      this._initialized = true;
    } catch (e) {
      console.warn('[Synth] Web Audio not available:', e);
      return false;
    }
    return true;
  }

  /**
   * Resume the AudioContext if it's in a suspended state (browser autoplay policy).
   */
  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  /**
   * Ensure the AudioContext is ready and return the current gain node.
   * @returns {GainNode|null}
   */
  _prepare() {
    if (!this.init()) return null;
    this.resume();
    return this.masterGain;
  }

  /**
   * Create a simple oscillator with envelope.
   * @param {number} frequency - Hz
   * @param {string} type - OscillatorNode type: 'sine' | 'square' | 'sawtooth' | 'triangle'
   * @param {number} duration - Seconds
   * @param {number} [gain=0.3] - Peak amplitude
   * @param {number} [startTime=0] - Offset from current time
   * @returns {OscillatorNode} The oscillator (already started)
   */
  _playTone(frequency, type, duration, gain = 0.3, startTime = 0) {
    const dest = this._prepare();
    if (!dest) return null;

    const now = this.ctx.currentTime + startTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    // AD envelope (fast attack, sustain, release)
    const attackTime = 0.005;
    const releaseTime = Math.min(duration * 0.3, 0.15);
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(gain, now + attackTime);
    gainNode.gain.setValueAtTime(gain, now + duration - releaseTime);
    gainNode.gain.linearRampToValueAtTime(0, now + duration);

    osc.connect(gainNode);
    gainNode.connect(dest);

    osc.start(now);
    osc.stop(now + duration + 0.05);

    return osc;
  }

  /**
   * Create a noise-like burst using a buffer source.
   * @param {number} duration - Seconds
   * @param {number} [gain=0.15]
   * @param {number} [startTime=0]
   */
  _playNoise(duration, gain = 0.15, startTime = 0) {
    const dest = this._prepare();
    if (!dest) return;

    const now = this.ctx.currentTime + startTime;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(gain, now);
    gainNode.gain.linearRampToValueAtTime(0, now + duration);

    source.connect(gainNode);
    gainNode.connect(dest);
    source.start(now);
    source.stop(now + duration + 0.05);
  }

  // ─── Public SFX Methods ──────────────────────────────────────────

  /**
   * Play a short pleasant chime for a standard match.
   */
  playMatch() {
    this._playTone(523.25, 'sine', 0.1, 0.25);        // C5
    this._playTone(659.25, 'sine', 0.08, 0.12, 0.02); // E5 — slightly delayed
  }

  /**
   * Play ascending notes for longer chains.
   * @param {number} chainLength - Number of tiles in the chain
   */
  playChain(chainLength) {
    const baseFreq = 440; // A4
    const notes = Math.min(chainLength, 6);

    for (let i = 0; i < notes; i++) {
      const freq = baseFreq * Math.pow(2, i / 12); // ascend by semitones
      const delay = i * 0.04;
      this._playTone(freq, 'sine', 0.12, 0.2 - i * 0.02, delay);
    }
  }

  /**
   * Play a celebratory swell for a bloom activation.
   */
  playBloom() {
    const dest = this._prepare();
    if (!dest) return;

    const now = this.ctx.currentTime;
    const duration = 0.8;

    // Rising pitch sweep on a sawtooth
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + duration * 0.6);
    osc.frequency.setValueAtTime(880, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
    gain.gain.setValueAtTime(0.2, now + duration * 0.5);
    gain.gain.linearRampToValueAtTime(0, now + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.05);

    // Accompanying sine chord (major third)
    this._playTone(523.25, 'sine', duration * 0.8, 0.15, 0.05);
    this._playTone(659.25, 'sine', duration * 0.7, 0.12, 0.1);
    this._playTone(783.99, 'sine', duration * 0.6, 0.1, 0.15);

    // Sparkle noise
    this._playNoise(0.3, 0.08, 0.1);
  }

  /**
   * Play a victory fanfare (chord).
   */
  playComplete() {
    const duration = 1.2;

    // Rising arpeggio
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    for (let i = 0; i < notes.length; i++) {
      this._playTone(notes[i], 'sine', duration * 0.5, 0.2, i * 0.15);
    }

    // Sustained chord starting after arpeggio
    this._playTone(523.25, 'triangle', duration * 0.6, 0.15, 0.5);
    this._playTone(659.25, 'triangle', duration * 0.5, 0.12, 0.55);
    this._playTone(783.99, 'triangle', duration * 0.4, 0.1, 0.6);
  }

  /**
   * Play a soft descending tone for failure.
   */
  playFail() {
    const dest = this._prepare();
    if (!dest) return;

    const now = this.ctx.currentTime;
    const duration = 0.7;

    // Descending tone
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.02);
    gain.gain.linearRampToValueAtTime(0, now + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.05);

    // Soft sub tone
    this._playTone(110, 'sine', duration * 0.8, 0.08, 0.05);
  }

  /**
   * Play a short click for UI interactions.
   */
  playClick() {
    this._playTone(800, 'sine', 0.04, 0.1);
    this._playTone(1200, 'sine', 0.03, 0.05, 0.01);
  }

  /**
   * Set the master volume for a category.
   * @param {'sfx'|'music'} type
   * @param {number} vol - 0 to 1
   */
  setVolume(type, vol) {
    this._volume[type] = Math.max(0, Math.min(1, vol));
    if (this.masterGain && type === 'sfx') {
      this.masterGain.gain.value = this._volume.sfx;
    }
  }

  /**
   * Get the current volume for a category.
   * @param {'sfx'|'music'} type
   * @returns {number}
   */
  getVolume(type) {
    return this._volume[type] || 0;
  }

  /**
   * Mute all audio.
   */
  mute() {
    if (this.masterGain) {
      this.masterGain.gain.value = 0;
    }
    this._prevSfxVolume = this._volume.sfx;
  }

  /**
   * Unmute to previous volume levels.
   */
  unmute() {
    if (this.masterGain) {
      this.masterGain.gain.value = this._prevSfxVolume !== undefined ? this._prevSfxVolume : this._volume.sfx;
    }
  }

  /**
   * Whether the synth has been initialized.
   * @returns {boolean}
   */
  get isReady() {
    return this._initialized;
  }

  /**
   * Whether audio is supported in this browser.
   * @returns {boolean}
   */
  static get isSupported() {
    return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext);
  }
}

export default Synth;
