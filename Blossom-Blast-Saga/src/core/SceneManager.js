/**
 * Scene interface (contract for objects passed to `add`):
 *   { enter(), update(dt), render(ctx), exit() }
 *
 * Each method is optional — SceneManager silently skips missing ones.
 */

export class SceneManager {
  constructor() {
    /** @type {Object<string, Object>} */
    this._scenes = {};
    /** @type {Object|null} */
    this._current = null;
    /** @type {string|null} */
    this._currentName = null;
  }

  /**
   * Register a scene with a name.
   * @param {string} name
   * @param {{ enter?: Function, update?: Function, render?: Function, exit?: Function }} scene
   */
  add(name, scene) {
    this._scenes[name] = scene;
  }

  /**
   * Transition to a named scene.
   * Calls exit() on the current scene.  Does NOT auto-call enter() —
   * the caller passes args via enter() after switch() returns.
   * This prevents double-enter and allows passing level data etc.
   * @param {string} name
   * @returns {Object} The target scene (caller invokes .enter() themselves).
   */
  switch(name) {
    const target = this._scenes[name];
    if (!target) {
      console.warn(`[SceneManager] No scene registered with name "${name}"`);
      return null;
    }

    if (this._current && this._current !== target) {
      if (typeof this._current.exit === 'function') {
        this._current.exit();
      }
    }

    this._current = target;
    this._currentName = name;
    return target;
  }

  /**
   * Delegate update to the active scene.
   * @param {number} dt Delta time in ms
   */
  update(dt) {
    if (this._current && typeof this._current.update === 'function') {
      this._current.update(dt);
    }
  }

  /**
   * Delegate render to the active scene.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    if (this._current && typeof this._current.render === 'function') {
      this._current.render(ctx);
    }
  }

  /**
   * Returns the name of the active scene, or null.
   * @returns {string|null}
   */
  get currentName() {
    return this._currentName;
  }

  /**
   * Returns the active scene object, or null.
   * @returns {Object|null}
   */
  get current() {
    return this._current;
  }

  /**
   * Remove a registered scene.
   * If it is the active scene, exit is called before removal.
   * @param {string} name
   */
  remove(name) {
    const scene = this._scenes[name];
    if (!scene) return;

    if (this._current === scene) {
      if (typeof scene.exit === 'function') {
        scene.exit();
      }
      this._current = null;
      this._currentName = null;
    }

    delete this._scenes[name];
  }
}
