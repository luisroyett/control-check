/**
 * Perfiles de reconocimiento de controles y mapeo estándar W3C Gamepad API.
 * Soporta PlayStation 3/4/5, Nintendo Switch Pro, Wii U Pro, Xbox (360/One/Series)
 * y cualquier control genérico o no listado mediante detección adaptable.
 */

export const CONTROLLER_PROFILES = {
  ps5: {
    id: 'ps5',
    name: 'PlayStation 5 (DualSense)',
    shortName: 'PS5 DualSense',
    brand: 'Sony',
    accent: '#38bdf8',
    stickLayout: 'symmetrical',
    hasTouchpad: true,
    hasMute: true,
    buttons: {
      0: { label: '✕', name: 'Cruz (Cross)', color: '#3b82f6' },
      1: { label: '○', name: 'Círculo (Circle)', color: '#ef4444' },
      2: { label: '□', name: 'Cuadrado (Square)', color: '#ec4899' },
      3: { label: '△', name: 'Triángulo (Triangle)', color: '#22c55e' },
      4: { label: 'L1', name: 'L1' },
      5: { label: 'R1', name: 'R1' },
      6: { label: 'L2', name: 'Gatillo L2', analog: true },
      7: { label: 'R2', name: 'Gatillo R2', analog: true },
      8: { label: 'Create', name: 'Botón Create' },
      9: { label: 'Options', name: 'Botón Options' },
      10: { label: 'L3', name: 'Click Stick Izq. (L3)' },
      11: { label: 'R3', name: 'Click Stick Der. (R3)' },
      12: { label: '↑', name: 'Cruceta Arriba' },
      13: { label: '↓', name: 'Cruceta Abajo' },
      14: { label: '←', name: 'Cruceta Izquierda' },
      15: { label: '→', name: 'Cruceta Derecha' },
      16: { label: 'PS', name: 'Botón PlayStation' },
      17: { label: 'Pad', name: 'Panel Táctil (Click)' },
      18: { label: 'Mute', name: 'Silenciar Micrófono' },
    },
  },
  ps4: {
    id: 'ps4',
    name: 'PlayStation 4 (DualShock 4)',
    shortName: 'PS4 DualShock 4',
    brand: 'Sony',
    accent: '#60a5fa',
    stickLayout: 'symmetrical',
    hasTouchpad: true,
    buttons: {
      0: { label: '✕', name: 'Cruz (Cross)', color: '#3b82f6' },
      1: { label: '○', name: 'Círculo (Circle)', color: '#ef4444' },
      2: { label: '□', name: 'Cuadrado (Square)', color: '#ec4899' },
      3: { label: '△', name: 'Triángulo (Triangle)', color: '#22c55e' },
      4: { label: 'L1', name: 'L1' },
      5: { label: 'R1', name: 'R1' },
      6: { label: 'L2', name: 'Gatillo L2', analog: true },
      7: { label: 'R2', name: 'Gatillo R2', analog: true },
      8: { label: 'Share', name: 'Botón Share' },
      9: { label: 'Options', name: 'Botón Options' },
      10: { label: 'L3', name: 'Click Stick Izq. (L3)' },
      11: { label: 'R3', name: 'Click Stick Der. (R3)' },
      12: { label: '↑', name: 'Cruceta Arriba' },
      13: { label: '↓', name: 'Cruceta Abajo' },
      14: { label: '←', name: 'Cruceta Izquierda' },
      15: { label: '→', name: 'Cruceta Derecha' },
      16: { label: 'PS', name: 'Botón PlayStation' },
      17: { label: 'Pad', name: 'Panel Táctil (Click)' },
    },
  },
  ps3: {
    id: 'ps3',
    name: 'PlayStation 3 (DualShock 3 / SIXAXIS)',
    shortName: 'PS3 DualShock 3',
    brand: 'Sony',
    accent: '#818cf8',
    stickLayout: 'symmetrical',
    hasTouchpad: false,
    buttons: {
      0: { label: '✕', name: 'Cruz (Cross)', color: '#3b82f6' },
      1: { label: '○', name: 'Círculo (Circle)', color: '#ef4444' },
      2: { label: '□', name: 'Cuadrado (Square)', color: '#ec4899' },
      3: { label: '△', name: 'Triángulo (Triangle)', color: '#22c55e' },
      4: { label: 'L1', name: 'L1' },
      5: { label: 'R1', name: 'R1' },
      6: { label: 'L2', name: 'Gatillo L2', analog: true },
      7: { label: 'R2', name: 'Gatillo R2', analog: true },
      8: { label: 'Select', name: 'Botón Select' },
      9: { label: 'Start', name: 'Botón Start' },
      10: { label: 'L3', name: 'Click Stick Izq. (L3)' },
      11: { label: 'R3', name: 'Click Stick Der. (R3)' },
      12: { label: '↑', name: 'Cruceta Arriba' },
      13: { label: '↓', name: 'Cruceta Abajo' },
      14: { label: '←', name: 'Cruceta Izquierda' },
      15: { label: '→', name: 'Cruceta Derecha' },
      16: { label: 'PS', name: 'Botón PS' },
    },
  },
  xbox: {
    id: 'xbox',
    name: 'Xbox (360 / One / Series X|S)',
    shortName: 'Xbox Controller',
    brand: 'Microsoft',
    accent: '#4ade80',
    stickLayout: 'asymmetrical',
    buttons: {
      0: { label: 'A', name: 'Botón A', color: '#22c55e' },
      1: { label: 'B', name: 'Botón B', color: '#ef4444' },
      2: { label: 'X', name: 'Botón X', color: '#3b82f6' },
      3: { label: 'Y', name: 'Botón Y', color: '#eab308' },
      4: { label: 'LB', name: 'Bumper Izq. (LB)' },
      5: { label: 'RB', name: 'Bumper Der. (RB)' },
      6: { label: 'LT', name: 'Gatillo Izq. (LT)', analog: true },
      7: { label: 'RT', name: 'Gatillo Der. (RT)', analog: true },
      8: { label: 'View', name: 'Botón View / Back' },
      9: { label: 'Menu', name: 'Botón Menu / Start' },
      10: { label: 'LS', name: 'Click Stick Izq. (LS)' },
      11: { label: 'RS', name: 'Click Stick Der. (RS)' },
      12: { label: '↑', name: 'Cruceta Arriba' },
      13: { label: '↓', name: 'Cruceta Abajo' },
      14: { label: '←', name: 'Cruceta Izquierda' },
      15: { label: '→', name: 'Cruceta Derecha' },
      16: { label: 'Xbox', name: 'Botón Guía Xbox' },
      17: { label: 'Share', name: 'Botón Share (Series)' },
    },
  },
  'switch-pro': {
    id: 'switch-pro',
    name: 'Nintendo Switch Pro Controller',
    shortName: 'Switch Pro',
    brand: 'Nintendo',
    accent: '#f43f5e',
    stickLayout: 'asymmetrical',
    buttons: {
      0: { label: 'B', name: 'Botón B (Abajo)' },
      1: { label: 'A', name: 'Botón A (Derecha)' },
      2: { label: 'Y', name: 'Botón Y (Izquierda)' },
      3: { label: 'X', name: 'Botón X (Arriba)' },
      4: { label: 'L', name: 'Botón L' },
      5: { label: 'R', name: 'Botón R' },
      6: { label: 'ZL', name: 'Gatillo ZL', analog: true },
      7: { label: 'ZR', name: 'Gatillo ZR', analog: true },
      8: { label: '−', name: 'Botón Menos (−)' },
      9: { label: '+', name: 'Botón Más (+)' },
      10: { label: 'LS', name: 'Click Stick Izq.' },
      11: { label: 'RS', name: 'Click Stick Der.' },
      12: { label: '↑', name: 'Cruceta Arriba' },
      13: { label: '↓', name: 'Cruceta Abajo' },
      14: { label: '←', name: 'Cruceta Izquierda' },
      15: { label: '→', name: 'Cruceta Derecha' },
      16: { label: 'Home', name: 'Botón Home' },
      17: { label: 'Cap', name: 'Botón Captura' },
    },
  },
  'wiiu-pro': {
    id: 'wiiu-pro',
    name: 'Nintendo Wii U Pro Controller',
    shortName: 'Wii U Pro',
    brand: 'Nintendo',
    accent: '#06b6d4',
    stickLayout: 'top-symmetrical',
    buttons: {
      0: { label: 'B', name: 'Botón B (Abajo)' },
      1: { label: 'A', name: 'Botón A (Derecha)' },
      2: { label: 'Y', name: 'Botón Y (Izquierda)' },
      3: { label: 'X', name: 'Botón X (Arriba)' },
      4: { label: 'L', name: 'Botón L' },
      5: { label: 'R', name: 'Botón R' },
      6: { label: 'ZL', name: 'Gatillo ZL', analog: true },
      7: { label: 'ZR', name: 'Gatillo ZR', analog: true },
      8: { label: '−', name: 'Botón Select (−)' },
      9: { label: '+', name: 'Botón Start (+)' },
      10: { label: 'LS', name: 'Click Stick Izq.' },
      11: { label: 'RS', name: 'Click Stick Der.' },
      12: { label: '↑', name: 'Cruceta Arriba' },
      13: { label: '↓', name: 'Cruceta Abajo' },
      14: { label: '←', name: 'Cruceta Izquierda' },
      15: { label: '→', name: 'Cruceta Derecha' },
      16: { label: 'Home', name: 'Botón Home' },
    },
  },
  generic: {
    id: 'generic',
    name: 'Control Genérico / Universal PC',
    shortName: 'Genérico PC',
    brand: 'Universal',
    accent: '#a78bfa',
    stickLayout: 'symmetrical',
    buttons: {
      0: { label: '1', name: 'Botón 1 (Abajo / A)' },
      1: { label: '2', name: 'Botón 2 (Derecha / B)' },
      2: { label: '3', name: 'Botón 3 (Izquierda / X)' },
      3: { label: '4', name: 'Botón 4 (Arriba / Y)' },
      4: { label: 'L1', name: 'Botón Superior Izq. (L1)' },
      5: { label: 'R1', name: 'Botón Superior Der. (R1)' },
      6: { label: 'L2', name: 'Gatillo Izq. (L2)', analog: true },
      7: { label: 'R2', name: 'Gatillo Der. (R2)', analog: true },
      8: { label: 'Select', name: 'Select / Back' },
      9: { label: 'Start', name: 'Start / Menu' },
      10: { label: 'L3', name: 'Click Stick Izq.' },
      11: { label: 'R3', name: 'Click Stick Der.' },
      12: { label: '↑', name: 'Cruceta Arriba' },
      13: { label: '↓', name: 'Cruceta Abajo' },
      14: { label: '←', name: 'Cruceta Izquierda' },
      15: { label: '→', name: 'Cruceta Derecha' },
      16: { label: 'Mode', name: 'Botón Central / Mode' },
    },
  },
};

/**
 * Devuelve la ruta al icono SVG de `Gamepad-Prompt-Asset-Pack` para un perfil y botón.
 */
export function getButtonIcon(profileId, btnIndex) {
  const sharedShoulders = {
    4: 'assets/icons/Shared/shared-L1.svg',
    5: 'assets/icons/Shared/shared-R1.svg',
    6: 'assets/icons/Shared/shared-L2.svg',
    7: 'assets/icons/Shared/shared-R2.svg',
    10: 'assets/icons/Shared/shared-L3 Click.svg',
    11: 'assets/icons/Shared/shared-R3 Click.svg',
    12: 'assets/icons/Shared/shared-D-PAD Up.svg',
    13: 'assets/icons/Shared/shared-D-PA Down.svg',
    14: 'assets/icons/Shared/shared-D-PAD Left.svg',
    15: 'assets/icons/Shared/shared-D-PAD Right.svg',
  };

  if (profileId === 'ps5' || profileId === 'ps4' || profileId === 'ps3') {
    const psMap = {
      0: 'assets/icons/PlayStation/ps-Cross-Color.svg',
      1: 'assets/icons/PlayStation/ps-Circle-Color.svg',
      2: 'assets/icons/PlayStation/ps-Square-Color.svg',
      3: 'assets/icons/PlayStation/ps-Triangle-Color.svg',
      4: 'assets/icons/Shared/shared-L1.svg',
      5: 'assets/icons/Shared/shared-R1.svg',
      6: 'assets/icons/Shared/shared-L2.svg',
      7: 'assets/icons/Shared/shared-R2.svg',
      8: profileId === 'ps5'
        ? 'assets/icons/PlayStation/ps5-Create.svg'
        : profileId === 'ps4'
          ? 'assets/icons/PlayStation/ps4-Share.svg'
          : 'assets/icons/PlayStation/ps3-Select.svg',
      9: profileId === 'ps3'
        ? 'assets/icons/PlayStation/ps3-Start.svg'
        : 'assets/icons/PlayStation/ps5-Option.svg',
      10: 'assets/icons/Shared/shared-L3 Click.svg',
      11: 'assets/icons/Shared/shared-R3 Click.svg',
      12: 'assets/icons/PlayStation/ps-D-PAD Up.svg',
      13: 'assets/icons/PlayStation/ps-D-PAD Down.svg',
      14: 'assets/icons/PlayStation/ps-D-PAD Left.svg',
      15: 'assets/icons/PlayStation/ps-D-PAD Right.svg',
      16: 'assets/icons/PlayStation/ps-Guide.svg',
      17: profileId === 'ps5'
        ? 'assets/icons/PlayStation/ps5-Touchpad Click.svg'
        : 'assets/icons/PlayStation/ps4-Touchpad Click.svg',
      18: 'assets/icons/PlayStation/ps5-Mute.svg',
    };
    return psMap[btnIndex] || null;
  }

  if (profileId === 'xbox') {
    const xboxMap = {
      ...sharedShoulders,
      0: 'assets/icons/Shared/shared-A-Color.svg',
      1: 'assets/icons/Shared/shared-B-Color.svg',
      2: 'assets/icons/Shared/shared-X-Color.svg',
      3: 'assets/icons/Shared/shared-Y-Color.svg',
      4: 'assets/icons/Shared/shared-Left Bumper.svg',
      5: 'assets/icons/Shared/shared-Right Bumper.svg',
      6: 'assets/icons/Shared/shared-Left Trigger.svg',
      7: 'assets/icons/Shared/shared-Right Trigger.svg',
      8: 'assets/icons/Xbox/xbox-View.svg',
      9: 'assets/icons/Xbox/xbox-Menu.svg',
      16: 'assets/icons/Xbox/xbox-Guide.svg',
      17: 'assets/icons/Xbox/xbox-Share.svg',
    };
    return xboxMap[btnIndex] || null;
  }

  if (profileId === 'switch-pro' || profileId === 'wiiu-pro') {
    const nintendoMap = {
      ...sharedShoulders,
      0: 'assets/icons/Nintendo/nintendo-positional prompt B.svg',
      1: 'assets/icons/Nintendo/nintendo-positional prompt A.svg',
      2: 'assets/icons/Nintendo/nintendo-positional prompt Y.svg',
      3: 'assets/icons/Nintendo/nintendo-positional prompt X.svg',
      4: 'assets/icons/Nintendo/nintendo-L.svg',
      5: 'assets/icons/Nintendo/nintendo-R.svg',
      6: 'assets/icons/Nintendo/nintendo-ZL.svg',
      7: 'assets/icons/Nintendo/nintendo-ZR.svg',
      8: 'assets/icons/Nintendo/nintendo-Minus.svg',
      9: 'assets/icons/Nintendo/nintendo-Plus.svg',
      16: 'assets/icons/Nintendo/nintendoswitch-Guide.svg',
      17: 'assets/icons/Nintendo/nintendoswitch-Capture.svg',
    };
    return nintendoMap[btnIndex] || null;
  }

  // Genérico / DirectInput (soporta 0..32)
  const genericMap = {
    ...sharedShoulders,
    8: 'assets/icons/Shared/shared-Select.svg',
    9: 'assets/icons/Shared/shared-Start.svg',
    16: 'assets/icons/Shared/shared-Guide.svg',
  };
  if (genericMap[btnIndex]) return genericMap[btnIndex];
  if (btnIndex >= 0 && btnIndex <= 32) {
    return `assets/icons/DirectInput/directinput-${btnIndex}.svg`;
  }
  return null;
}

/**
 * Extrae Vendor ID y Product ID en hexadecimal (minúsculas) si están presentes en gamepad.id.
 * Ejemplos de formatos:
 * - "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)"
 * - "054c-0ce6-DualSense Wireless Controller"
 * - "Xbox 360 Controller (XInput STANDARD GAMEPAD)"
 */
export function parseHardwareIds(gamepadId = '') {
  const lower = gamepadId.toLowerCase();
  let vendor = null;
  let product = null;

  const vpMatch = lower.match(/vendor:\s*([0-9a-f]{4}).*?product:\s*([0-9a-f]{4})/);
  if (vpMatch) {
    vendor = vpMatch[1];
    product = vpMatch[2];
  } else {
    const dashMatch = lower.match(/^([0-9a-f]{4})-([0-9a-f]{4})-/);
    if (dashMatch) {
      vendor = dashMatch[1];
      product = dashMatch[2];
    }
  }

  return { vendor, product };
}

/**
 * Detecta automáticamente el perfil más adecuado para un control conectado.
 * Devuelve { profile, confidence, detectedLabel }.
 */
export function detectControllerProfile(gamepad) {
  if (!gamepad) {
    return {
      profile: CONTROLLER_PROFILES.generic,
      confidence: 'fallback',
      detectedLabel: 'Sin control',
    };
  }

  const rawId = gamepad.id || '';
  const lower = rawId.toLowerCase();
  const { vendor, product } = parseHardwareIds(rawId);

  // 1. Sony PlayStation (Vendor 054c)
  if (vendor === '054c' || lower.includes('playstation') || lower.includes('dualshock') || lower.includes('dualsense') || lower.includes('sixaxis')) {
    if (product === '0ce6' || product === '0df2' || lower.includes('dualsense') || lower.includes('ps5')) {
      return { profile: CONTROLLER_PROFILES.ps5, confidence: 'exact', detectedLabel: 'PS5 DualSense detectado' };
    }
    if (product === '05c4' || product === '09cc' || product === '0ba0' || lower.includes('dualshock 4') || lower.includes('ps4') || lower.includes('wireless controller')) {
      return { profile: CONTROLLER_PROFILES.ps4, confidence: 'exact', detectedLabel: 'PS4 DualShock 4 detectado' };
    }
    if (product === '0268' || lower.includes('ps3') || lower.includes('playstation(r)3') || lower.includes('sixaxis') || lower.includes('dualshock 3')) {
      return { profile: CONTROLLER_PROFILES.ps3, confidence: 'exact', detectedLabel: 'PS3 DualShock 3 detectado' };
    }
    return { profile: CONTROLLER_PROFILES.ps4, confidence: 'family', detectedLabel: 'Control PlayStation detectado' };
  }

  // 2. Nintendo (Vendor 057e)
  if (vendor === '057e' || lower.includes('nintendo') || lower.includes('wii u') || lower.includes('switch') || lower.includes('pro controller')) {
    if (product === '0330' || product === '0306' || lower.includes('wii u') || lower.includes('wiiu') || lower.includes('rvl-cnt')) {
      return { profile: CONTROLLER_PROFILES['wiiu-pro'], confidence: 'exact', detectedLabel: 'Wii U Pro detectado' };
    }
    if (product === '2009' || lower.includes('switch') || lower.includes('pro controller')) {
      return { profile: CONTROLLER_PROFILES['switch-pro'], confidence: 'exact', detectedLabel: 'Switch Pro detectado' };
    }
    return { profile: CONTROLLER_PROFILES['switch-pro'], confidence: 'family', detectedLabel: 'Control Nintendo detectado' };
  }

  // 3. Microsoft Xbox (Vendor 045e or XInput)
  if (vendor === '045e' || lower.includes('xbox') || lower.includes('xinput') || lower.includes('x-box') || lower.includes('microsoft')) {
    let label = 'Xbox Controller detectado';
    if (lower.includes('360')) label = 'Xbox 360 detectado';
    else if (lower.includes('series')) label = 'Xbox Series X|S detectado';
    else if (lower.includes('one')) label = 'Xbox One detectado';
    return { profile: CONTROLLER_PROFILES.xbox, confidence: 'exact', detectedLabel: label };
  }

  // 4. Fallback para controles genéricos o no listados
  return {
    profile: CONTROLLER_PROFILES.generic,
    confidence: 'generic',
    detectedLabel: gamepad.mapping === 'standard' ? 'Control Estándar / Genérico' : 'Control Personalizado / No listado',
  };
}
