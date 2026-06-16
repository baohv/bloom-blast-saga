/**
 * Particle system for visual effects: match pops, bloom bursts, cascades.
 */

class ParticleSystem {
  constructor() {
    /** @type {Array<{x:number, y:number, vx:number, vy:number, life:number, maxLife:number, size:number, color:string, alpha:number, rotation:number, dr:number, type:string}>} */
    this.particles = [];
  }

  /**
   * Emit a burst of particles from a point.
   * @param {number} x - Center x position
   * @param {number} y - Center y position
   * @param {number} count - Number of particles to emit
   * @param {string} color - CSS color string
   * @param {Object} [config] - Optional configuration overrides
   * @param {number} [config.speed] - Base speed of particles (pixels/sec)
   * @param {number} [config.life] - Lifetime in seconds
   * @param {number} [config.size] - Radius of each particle
   * @param {number} [config.spread] - Angular spread in radians (default 2*PI)
   * @param {string} [config.type] - Particle shape: 'circle' | 'star' | 'petal'
   * @param {boolean} [config.gravity] - Whether gravity pulls particles down
   */
  emit(x, y, count, color, config = {}) {
    if (!color) color = '#FFD700';
    const speed = config.speed || 3;
    const life = config.life || 1;
    const size = config.size || 4;
    const spread = config.spread !== undefined ? config.spread : Math.PI * 2;
    const type = config.type || 'circle';
    const gravity = config.gravity !== false;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * spread - spread / 2 + (Math.random() - 0.5) * 0.5;
      const spd = speed * (0.5 + Math.random() * 0.8);
      const hueShift = (Math.random() - 0.5) * 30;
      const particleColor = hueShift !== 0 ? this._shiftColor(color, hueShift) : color;

      this.particles.push({
        x: x + (Math.random() - 0.5) * 4,
        y: y + (Math.random() - 0.5) * 4,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: life * (0.6 + Math.random() * 0.4),
        maxLife: life,
        size: size * (0.6 + Math.random() * 0.6),
        color: particleColor,
        alpha: 1,
        rotation: Math.random() * Math.PI * 2,
        dr: (Math.random() - 0.5) * 4,
        type,
        gravity
      });
    }
  }

  /**
   * Emit particles along a line between two points (for chain effects).
   * @param {number} x1 - Start x
   * @param {number} y1 - Start y
   * @param {number} x2 - End x
   * @param {number} y2 - End y
   * @param {number} count - Particles per segment
   * @param {string} color - CSS color
   * @param {Object} [config] - Optional configuration
   */
  emitLine(x1, y1, x2, y2, count, color, config = {}) {
    const segments = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 10));
    const perSegment = Math.max(1, Math.ceil(count / segments));
    for (let s = 0; s <= segments; s++) {
      const t = segments > 0 ? s / segments : 0.5;
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      this.emit(x, y, perSegment, color, { ...config, speed: 1.5, spread: Math.PI, size: 3 });
    }
  }

  /**
   * Emit a ring burst (for bloom/level complete).
   * @param {number} x - Center x
   * @param {number} y - Center y
   * @param {number} radius - Ring radius
   * @param {number} count - Number of particles
   * @param {string} color - CSS color
   */
  emitRing(x, y, radius, count, color) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      this.particles.push({
        x: x + Math.cos(angle) * radius * 0.2,
        y: y + Math.sin(angle) * radius * 0.2,
        vx: Math.cos(angle) * radius * 0.03,
        vy: Math.sin(angle) * radius * 0.03,
        life: 1.2,
        maxLife: 1.2,
        size: 3 + Math.random() * 3,
        color,
        alpha: 1,
        rotation: angle,
        dr: 0.5,
        type: 'circle',
        gravity: false
      });
    }
  }

  /**
   * Update all particles by delta time.
   * @param {number} dt - Delta time in seconds
   */
  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      if (p.gravity) p.vy += 0.15 * dt * 60;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.rotation += p.dr * dt;
      p.life -= dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  /**
   * Render all active particles to the canvas context.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      switch (p.type) {
        case 'star':
          this._drawStar(ctx, p);
          break;
        case 'petal':
          this._drawPetal(ctx, p);
          break;
        default:
          this._drawCircle(ctx, p);
      }

      ctx.restore();
    }
  }

  /**
   * Shift a hex color by a hue angle (in degrees).
   * @param {string} hex - Hex color string
   * @param {number} shiftDeg - Hue shift in degrees
   * @returns {string} - Shifted hex color
   */
  _shiftColor(hex, shiftDeg) {
    // Simple wrap-around for common game colors — keeps it fast
    if (shiftDeg === 0) return hex;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    // Quick approximation: rotate towards next hue
    const brightness = (r + g + b) / 3;
    const shifted =
      shiftDeg > 0
        ? `hsl(${(shiftDeg) % 360}, 80%, ${brightness / 2.55}%)`
        : `hsl(${360 + shiftDeg}, 80%, ${brightness / 2.55}%)`;
    return shifted;
  }

  /**
   * Draw a simple filled circle particle.
   */
  _drawCircle(ctx, p) {
    ctx.beginPath();
    ctx.arc(0, 0, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    // Add a subtle glow
    if (p.alpha > 0.5) {
      ctx.shadowColor = p.color;
      ctx.shadowBlur = p.size * 2;
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  /**
   * Draw a 4-point star particle.
   */
  _drawStar(ctx, p) {
    const r = p.size;
    const spikes = 4;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const radius = i % 2 === 0 ? r : r * 0.4;
      const angle = (i * Math.PI) / spikes;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
  }

  /**
   * Draw a small petal-shaped particle.
   */
  _drawPetal(ctx, p) {
    const r = p.size;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  }

  /**
   * Get the current particle count.
   * @returns {number}
   */
  get count() {
    return this.particles.length;
  }

  /**
   * Remove all particles immediately.
   */
  clear() {
    this.particles.length = 0;
  }
}

/** Singleton particle system instance */
export const particles = new ParticleSystem();
export default ParticleSystem;
