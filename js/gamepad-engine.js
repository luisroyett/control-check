/**
 * Motor de lectura de Gamepad API a 60fps + Modo Simulación interactivo.
 */

export class GamepadEngine {
  constructor({ onFrame, onConnectionChange, onButtonEvent }) {
    this.onFrame = onFrame;
    this.onConnectionChange = onConnectionChange;
    this.onButtonEvent = onButtonEvent;

    this.activeSlot = 0;
    this.rafId = null;
    this.lastFrameTime = performance.now();
    this.fpsSamples = [];
    this.prevButtons = [];
    this.knownSlotIds = [null, null, null, null];
    this.simulationMode = false;

    // Estado simulado (para pruebas sin control físico o verificación visual)
    this.simState = {
      buttons: Array.from({ length: 19 }, () => ({ pressed: false, value: 0 })),
      axes: [0, 0, 0, 0],
    };

    this._handleConnect = this._handleConnect.bind(this);
    this._handleDisconnect = this._handleDisconnect.bind(this);
    this._loop = this._loop.bind(this);
  }

  start() {
    window.addEventListener('gamepadconnected', this._handleConnect);
    window.addEventListener('gamepaddisconnected', this._handleDisconnect);
    this._loop();
  }

  stop() {
    window.removeEventListener('gamepadconnected', this._handleConnect);
    window.removeEventListener('gamepaddisconnected', this._handleDisconnect);
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  _handleConnect(e) {
    this.activeSlot = e.gamepad.index;
    this.simulationMode = false;
    this.prevButtons = [];
    this.knownSlotIds[e.gamepad.index] = e.gamepad.id;
    this.onConnectionChange(this.getConnectedSlots(), e.gamepad, null);
  }

  _handleDisconnect(e) {
    const slots = this.getConnectedSlots();
    this.knownSlotIds[e.gamepad.index] = null;
    if (this.activeSlot === e.gamepad.index) {
      const firstActive = slots.findIndex(Boolean);
      this.activeSlot = firstActive >= 0 ? firstActive : 0;
    }
    this.prevButtons = [];
    this.onConnectionChange(slots, null, e.gamepad);
  }

  getConnectedSlots() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    return [0, 1, 2, 3].map((i) => pads[i] || null);
  }

  setActiveSlot(slotIndex) {
    this.activeSlot = slotIndex;
    this.prevButtons = [];
  }

  setSimulationMode(enabled) {
    this.simulationMode = enabled;
    this.prevButtons = [];
    if (!enabled) {
      this.resetSimState();
    }
  }

  resetSimState() {
    this.simState.buttons.forEach((b) => {
      b.pressed = false;
      b.value = 0;
    });
    this.simState.axes = [0, 0, 0, 0];
  }

  setSimButton(index, pressed, value = pressed ? 1 : 0) {
    if (index < 0 || index >= this.simState.buttons.length) return;
    this.simState.buttons[index] = { pressed, value };
  }

  setSimStick(side, x, y) {
    const clamp = (v) => Math.max(-1, Math.min(1, v));
    if (side === 'left') {
      this.simState.axes[0] = clamp(x);
      this.simState.axes[1] = clamp(y);
    } else {
      this.simState.axes[2] = clamp(x);
      this.simState.axes[3] = clamp(y);
    }
  }

  async testVibration() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads[this.activeSlot];
    if (!gp || !gp.vibrationActuator) {
      return { ok: false, reason: 'Este control o navegador no soporta vibración.' };
    }
    try {
      await gp.vibrationActuator.playEffect('dual-rumble', {
        startDelay: 0,
        duration: 450,
        weakMagnitude: 0.65,
        strongMagnitude: 0.85,
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: err.message || 'No se pudo activar la vibración.' };
    }
  }

  _loop() {
    const now = performance.now();
    const dt = now - this.lastFrameTime;
    this.lastFrameTime = now;
    if (dt > 0 && dt < 500) {
      this.fpsSamples.push(1000 / dt);
      if (this.fpsSamples.length > 30) this.fpsSamples.shift();
    }
    const avgHz = this.fpsSamples.length
      ? Math.round(this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length)
      : 60;

    const slots = this.getConnectedSlots();
    // Detección en tiempo real por sondeo (respalda gamepadconnected en segundo plano)
    slots.forEach((pad, idx) => {
      const prevId = this.knownSlotIds[idx];
      const currId = pad ? pad.id : null;
      if (currId && currId !== prevId) {
        this.knownSlotIds[idx] = currId;
        this.activeSlot = idx;
        this.onConnectionChange(slots, pad, null);
      } else if (!currId && prevId) {
        this.knownSlotIds[idx] = null;
        this.onConnectionChange(slots, null, { index: idx, id: prevId });
      }
    });
    const realGamepad = slots[this.activeSlot];

    let snapshot = null;
    if (realGamepad && !this.simulationMode) {
      snapshot = {
        source: 'hardware',
        id: realGamepad.id,
        index: realGamepad.index,
        mapping: realGamepad.mapping || 'non-standard',
        buttons: realGamepad.buttons.map((b) => ({ pressed: b.pressed, value: b.value })),
        axes: Array.from(realGamepad.axes),
        hasVibration: Boolean(realGamepad.vibrationActuator),
        rawGamepad: realGamepad,
      };
    } else if (this.simulationMode) {
      snapshot = {
        source: 'simulation',
        id: 'Simulador Interactivo (Web Gamepad)',
        index: this.activeSlot,
        mapping: 'standard',
        buttons: this.simState.buttons.map((b) => ({ ...b })),
        axes: [...this.simState.axes],
        hasVibration: false,
        rawGamepad: null,
      };
    }

    if (snapshot) {
      snapshot.buttons.forEach((btn, idx) => {
        const wasPressed = this.prevButtons[idx] || false;
        if (btn.pressed && !wasPressed) {
          this.onButtonEvent(idx, btn.value, snapshot);
        }
        this.prevButtons[idx] = btn.pressed;
      });
    } else {
      this.prevButtons = [];
    }

    this.onFrame({ snapshot, slots, avgHz });
    this.rafId = requestAnimationFrame(this._loop);
  }
}
