/**
 * Perfiles de mapeo de control a teclado PC para juegos sin soporte nativo.
 * Incluye códigos Virtual-Key (VK) de Windows para inyección directa en segundo plano.
 */

export const VK_MAP = {
  Space: { label: 'Espacio', vk: 0x20 },
  Enter: { label: 'Enter', vk: 0x0D },
  Shift: { label: 'Shift', vk: 0x10 },
  Control: { label: 'Ctrl', vk: 0x11 },
  Alt: { label: 'Alt', vk: 0x12 },
  Tab: { label: 'Tab', vk: 0x09 },
  Escape: { label: 'Esc', vk: 0x1B },
  Backspace: { label: 'Retroceso', vk: 0x08 },
  ArrowUp: { label: '↑', vk: 0x26 },
  ArrowDown: { label: '↓', vk: 0x28 },
  ArrowLeft: { label: '←', vk: 0x25 },
  ArrowRight: { label: '→', vk: 0x27 },
  KeyW: { label: 'W', vk: 0x57 },
  KeyA: { label: 'A', vk: 0x41 },
  KeyS: { label: 'S', vk: 0x53 },
  KeyD: { label: 'D', vk: 0x44 },
  KeyE: { label: 'E', vk: 0x45 },
  KeyQ: { label: 'Q', vk: 0x51 },
  KeyR: { label: 'R', vk: 0x52 },
  KeyF: { label: 'F', vk: 0x46 },
  KeyC: { label: 'C', vk: 0x43 },
  KeyV: { label: 'V', vk: 0x56 },
  KeyZ: { label: 'Z', vk: 0x5A },
  KeyX: { label: 'X', vk: 0x58 },
  KeyG: { label: 'G', vk: 0x47 },
  Digit1: { label: '1', vk: 0x31 },
  Digit2: { label: '2', vk: 0x32 },
  Digit3: { label: '3', vk: 0x33 },
  Digit4: { label: '4', vk: 0x34 },
};

export const MAPPING_PRESETS = {
  'fps-action': {
    id: 'fps-action',
    name: 'Acción / Shooter PC (WASD)',
    stickMode: 'wasd',
    buttons: {
      0: 'Space',
      1: 'KeyC',
      2: 'KeyR',
      3: 'KeyE',
      4: 'KeyQ',
      5: 'KeyF',
      6: 'Shift',
      7: 'Enter',
      8: 'Tab',
      9: 'Escape',
      10: 'Shift',
      11: 'KeyV',
      12: 'Digit1',
      13: 'Digit2',
      14: 'Digit3',
      15: 'Digit4',
    },
  },
  platformer: {
    id: 'platformer',
    name: 'Plataformas / Emulador (Flechas)',
    stickMode: 'arrows',
    buttons: {
      0: 'KeyZ',
      1: 'KeyX',
      2: 'KeyC',
      3: 'KeyA',
      4: 'KeyQ',
      5: 'KeyW',
      6: 'Shift',
      7: 'Space',
      8: 'Backspace',
      9: 'Enter',
      12: 'ArrowUp',
      13: 'ArrowDown',
      14: 'ArrowLeft',
      15: 'ArrowRight',
    },
  },
  racing: {
    id: 'racing',
    name: 'Carreras / Conducción',
    stickMode: 'wasd',
    buttons: {
      0: 'Space',
      1: 'Shift',
      2: 'KeyC',
      3: 'KeyR',
      4: 'KeyQ',
      5: 'KeyE',
      6: 'KeyS',
      7: 'KeyW',
      8: 'Tab',
      9: 'Escape',
      12: 'ArrowUp',
      13: 'ArrowDown',
      14: 'ArrowLeft',
      15: 'ArrowRight',
    },
  },
};

const STORAGE_KEY = 'controlroyett_mapping_v1';

export function loadMappingConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && saved.buttons) return saved;
  } catch {
    // Usar preset por defecto
  }
  return {
    presetId: 'fps-action',
    stickMode: MAPPING_PRESETS['fps-action'].stickMode,
    buttons: { ...MAPPING_PRESETS['fps-action'].buttons },
  };
}

export function saveMappingConfig(cfg) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

/**
 * Convierte un KeyboardEvent.code o tecla en un código soportado + VK.
 */
export function resolveKeyCode(code, key) {
  if (VK_MAP[code]) return code;
  if (/^Key[A-Z]$/.test(code)) {
    const ch = code.slice(3);
    VK_MAP[code] = { label: ch, vk: ch.charCodeAt(0) };
    return code;
  }
  if (/^Digit[0-9]$/.test(code)) {
    const d = code.slice(5);
    VK_MAP[code] = { label: d, vk: d.charCodeAt(0) };
    return code;
  }
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Control';
  if (code === 'AltLeft' || code === 'AltRight') return 'Alt';
  if (key && key.length === 1) {
    const up = key.toUpperCase();
    const genCode = `Key${up}`;
    if (!VK_MAP[genCode]) {
      VK_MAP[genCode] = { label: up, vk: up.charCodeAt(0) };
    }
    return genCode;
  }
  return null;
}

export function getKeyLabel(code) {
  if (!code) return '—';
  return VK_MAP[code]?.label || code;
}

export function getKeyVk(code) {
  if (!code) return null;
  return VK_MAP[code]?.vk || null;
}
