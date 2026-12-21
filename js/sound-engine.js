/**
 * Motor de sonido táctil basado en Web Audio API (latencia ultrabaja, sin archivos externos).
 * Reproduce un "clic" mecánico limpio al presionar cualquier botón o hacer clic en L3/R3.
 * Nunca suena al mover o girar los joysticks.
 */

export class SoundEngine {
  constructor() {
    this.enabled = localStorage.getItem('controlroyett_sound') !== 'false';
    this.ctx = null;

    this._unlock = this._unlock.bind(this);
    window.addEventListener('pointerdown', this._unlock, { passive: true });
    window.addEventListener('keydown', this._unlock, { passive: true });
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _unlock() {
    this._ensureContext();
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
    localStorage.setItem('controlroyett_sound', String(this.enabled));
    if (this.enabled) {
      this._ensureContext();
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  /**
   * Reproduce un clic corto de botón de mando.
   * @param {number} btnIndex Índice del botón (B0..B18)
   */
  playButtonPress(btnIndex = 0) {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Frecuencia sutilmente diferenciada según tipo de botón:
    // - L3 / R3 (10, 11): clic un poco más grave y seco
    // - Cruceta (12..15): clic rápido y agudo
    // - Botones de acción (0..3) / otros: clic táctil estándar
    let startFreq = 760;
    let endFreq = 260;
    if (btnIndex === 10 || btnIndex === 11) {
      startFreq = 520;
      endFreq = 180;
    } else if (btnIndex >= 12 && btnIndex <= 15) {
      startFreq = 880;
      endFreq = 320;
    } else if (btnIndex === 6 || btnIndex === 7) {
      startFreq = 620;
      endFreq = 210;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.038);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }
}
