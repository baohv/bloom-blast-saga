class EventBus {
  constructor() {
    this._listeners = {};
  }

  /**
   * Subscribe to an event.
   * @param {string} event
   * @param {Function} fn
   * @returns {Function} unsubscribe function
   */
  on(event, fn) {
    if (!this._listeners[event]) {
      this._listeners[event] = [];
    }
    this._listeners[event].push(fn);
    return () => this.off(event, fn);
  }

  /**
   * Unsubscribe a specific callback from an event.
   * @param {string} event
   * @param {Function} fn
   */
  off(event, fn) {
    if (!this._listeners[event]) return;
    this._listeners[event] = this._listeners[event].filter(f => f !== fn);
  }

  /**
   * Publish an event to all subscribers.
   * @param {string} event
   * @param {...any} args
   */
  emit(event, ...args) {
    const list = this._listeners[event];
    if (list) {
      list.forEach(fn => {
        try {
          fn(...args);
        } catch (err) {
          console.error(`[EventBus] Error in handler for "${event}":`, err);
        }
      });
    }
  }

  /**
   * Remove all listeners for a given event, or all events if none specified.
   * @param {string} [event]
   */
  clear(event) {
    if (event) {
      delete this._listeners[event];
    } else {
      this._listeners = {};
    }
  }
}

export const bus = new EventBus();
