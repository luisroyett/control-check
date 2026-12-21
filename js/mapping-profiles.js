/**
 * Perfiles de mapeo de control a teclado/mouse PC para juegos sin soporte nativo.
 * Inspirado en perfiles populares de AntiMicroX, controller-input y gamepad-mapping en GitHub.
 * Incluye códigos Virtual-Key (VK) de Windows y acciones de mouse.
 */

export const VK_MAP = {
  MouseLeft: { label: 'Click Izq.', mouse: 'left' },
  MouseRight: { label: 'Click Der.', mouse: 'right' },
  MouseMiddle: { label: 'Click Med.', mouse: 'middle' },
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
  KeyH: { label: 'H', vk: 0x48 },
  KeyU: { label: 'U', vk: 0x55 },
  KeyI: { label: 'I', vk: 0x49 },
  KeyO: { label: 'O', vk: 0x4F },
  KeyJ: { label: 'J', vk: 0x4A },
  KeyK: { label: 'K', vk: 0x4B },
  KeyL: { label: 'L', vk: 0x4C },
  Digit1: { label: '1', vk: 0x31 },
  Digit2: { label: '2', vk: 0x32 },
  Digit3: { label: '3', vk: 0x33 },
  Digit4: { label: '4', vk: 0x34 },
  Digit5: { label: '5', vk: 0x35 },
  Digit6: { label: '6', vk: 0x36 },
};

export const MAPPING_PRESETS = {
  'fps-shooter': {
    id: 'fps-shooter',
    name: 'FPS / Shooter (CoD · CS2 · Valorant · Fortnite)',
    stickMode: 'wasd',
    rightStickMode: 'mouse',
    buttons: {
      0: 'Space',       // Saltar
      1: 'KeyC',        // Agacharse
      2: 'KeyR',        // Recargar
      3: 'Digit1',      // Cambiar arma
      4: 'KeyQ',        // Habilidad / Táctica
      5: 'KeyG',        // Granada / Equipo
      6: 'MouseRight',  // Apuntar (L2/LT)
      7: 'MouseLeft',   // Disparar (R2/RT)
      8: 'Tab',         // Marcador / Mapa
      9: 'Escape',      // Menú / Pausa
      10: 'Shift',      // Correr (L3)
      11: 'KeyV',       // Cuerpo a cuerpo (R3)
      12: 'Digit1',
      13: 'Digit2',
      14: 'Digit3',
      15: 'Digit4',
    },
  },
  minecraft: {
    id: 'minecraft',
    name: 'Minecraft Java Edition (WASD + Mouse)',
    stickMode: 'wasd',
    rightStickMode: 'mouse',
    buttons: {
      0: 'Space',       // Saltar
      1: 'KeyQ',        // Soltar ítem
      2: 'KeyE',        // Inventario
      3: 'KeyF',        // Cambiar mano
      4: 'Digit1',      // Hotbar 1
      5: 'Digit2',      // Hotbar 2
      6: 'MouseRight',  // Colocar / Usar
      7: 'MouseLeft',   // Romper / Atacar
      8: 'Tab',         // Lista jugadores
      9: 'Escape',      // Pausa
      10: 'Control',    // Sprint (L3)
      11: 'Shift',      // Agacharse (R3)
      12: 'Digit3',
      13: 'Digit4',
      14: 'Digit5',
      15: 'Digit6',
    },
  },
  'action-rpg': {
    id: 'action-rpg',
    name: 'Acción RPG / Souls-like (Elden Ring · Genshin)',
    stickMode: 'wasd',
    rightStickMode: 'mouse',
    buttons: {
      0: 'Space',       // Esquivar / Rodar
      1: 'KeyE',        // Interactuar
      2: 'KeyR',        // Curarse / Poción
      3: 'KeyQ',        // Fijar objetivo
      4: 'MouseRight',  // Bloquear / Parry (L1)
      5: 'MouseLeft',   // Ataque ligero (R1)
      6: 'KeyF',        // Habilidad / Ceniza (L2)
      7: 'Shift',       // Ataque fuerte (R2)
      8: 'KeyM',        // Mapa
      9: 'Escape',      // Menú
      10: 'Control',    // Sigilo / Agacharse
      11: 'KeyV',       // Centrar cámara
      12: 'Digit1',
      13: 'Digit2',
      14: 'Digit3',
      15: 'Digit4',
    },
  },
  'gta-sandbox': {
    id: 'gta-sandbox',
    name: 'GTA / Mundo Abierto (A pie + Vehículo)',
    stickMode: 'wasd',
    rightStickMode: 'mouse',
    buttons: {
      0: 'Space',       // Saltar / Freno de mano
      1: 'KeyC',        // Agacharse / Cámara
      2: 'KeyR',        // Recargar
      3: 'KeyF',        // Entrar / Salir vehículo
      4: 'Tab',         // Rueda de armas
      5: 'KeyQ',        // Cobertura
      6: 'MouseRight',  // Apuntar / Freno
      7: 'MouseLeft',   // Disparar / Acelerar
      8: 'KeyV',        // Cambiar vista
      9: 'Escape',      // Menú / Mapa
      10: 'Shift',      // Correr
      11: 'KeyH',       // Bocina / Mirar atrás
      12: 'ArrowUp',
      13: 'ArrowDown',
      14: 'ArrowLeft',
      15: 'ArrowRight',
    },
  },
  fighting: {
    id: 'fighting',
    name: 'Juegos de Lucha (Street Fighter · Tekken · MK)',
    stickMode: 'arrows',
    rightStickMode: 'none',
    buttons: {
      0: 'KeyJ',        // Patada débil
      1: 'KeyK',        // Patada fuerte
      2: 'KeyU',        // Puño débil
      3: 'KeyI',        // Puño fuerte
      4: 'Space',       // Agarre / Especial
      5: 'KeyO',        // Puño pesado
      6: 'Shift',       // Bloqueo / Ex
      7: 'KeyL',        // Patada pesada
      8: 'Backspace',
      9: 'Enter',
      12: 'ArrowUp',
      13: 'ArrowDown',
      14: 'ArrowLeft',
      15: 'ArrowRight',
    },
  },
  platformer: {
    id: 'platformer',
    name: 'Plataformas / Metroidvania (Hollow Knight · Celeste)',
    stickMode: 'arrows',
    rightStickMode: 'none',
    buttons: {
      0: 'KeyZ',        // Saltar
      1: 'KeyC',        // Dash / Esquivar
      2: 'KeyX',        // Atacar
      3: 'KeyA',        // Habilidad / Foco
      4: 'KeyQ',        // Mapa rápido
      5: 'KeyS',        // Super Dash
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
    name: 'Carreras / Simulador (Forza · NFS · ETS2)',
    stickMode: 'wasd',
    rightStickMode: 'none',
    buttons: {
      0: 'Space',       // Freno de mano
      1: 'Shift',       // Nitro / Boost
      2: 'KeyE',        // Subir marcha
      3: 'KeyC',        // Cambiar cámara
      4: 'KeyQ',        // Bajar marcha
      5: 'KeyH',        // Bocina
      6: 'KeyS',        // Frenar / Reversa
      7: 'KeyW',        // Acelerar
      8: 'Tab',
      9: 'Escape',
      12: 'ArrowUp',
      13: 'ArrowDown',
      14: 'ArrowLeft',
      15: 'ArrowRight',
    },
  },
};

const STORAGE_KEY = 'controlroyett_mapping_v2';

export function loadMappingConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && saved.buttons) return saved;
  } catch {
    // Usar preset por defecto
  }
  const def = MAPPING_PRESETS['fps-shooter'];
  return {
    presetId: def.id,
    stickMode: def.stickMode,
    rightStickMode: def.rightStickMode,
    buttons: { ...def.buttons },
  };
}

export function saveMappingConfig(cfg) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
}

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

export function getKeyAction(code) {
  if (!code) return null;
  return VK_MAP[code] || null;
}

export function getKeyVk(code) {
  return VK_MAP[code]?.vk || null;
}
