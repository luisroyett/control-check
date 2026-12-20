import { getButtonIcon } from './controller-profiles.js?v=4';

/**
 * Generador de esquemas SVG interactivos de alta precisión para cada tipo de control.
 * Integra los iconos SVG de Gamepad-Prompt-Asset-Pack directamente sobre los botones
 * del esquema y expone `data-btn` / `data-stick` para actualización a 60fps.
 */

function renderStick(side, cx, cy, clickBtnIndex, label) {
  const isLeft = side === 'left';
  return `
    <g class="stick-assembly" data-stick-zone="${side}" data-center-x="${cx}" data-center-y="${cy}">
      <!-- Base del socket -->
      <circle cx="${cx}" cy="${cy}" r="36" class="stick-socket" />
      <!-- Anillo de zona muerta (referencia visual ~8%) -->
      <circle cx="${cx}" cy="${cy}" r="5" class="stick-deadzone" />
      <!-- Guías de ejes -->
      <line x1="${cx - 32}" y1="${cy}" x2="${cx + 32}" y2="${cy}" class="stick-axis-line" />
      <line x1="${cx}" y1="${cy - 32}" x2="${cx}" y2="${cy + 32}" class="stick-axis-line" />
      <!-- Capuchón móvil del joystick -->
      <g class="stick-cap" data-stick="${side}" transform="translate(${cx}, ${cy})">
        <circle cx="0" cy="0" r="24" class="btn-shape stick-head" data-btn="${clickBtnIndex}">
          <title>${label} (Click = B${clickBtnIndex})</title>
        </circle>
        <circle cx="0" cy="0" r="15" class="stick-inner-ring" pointer-events="none" />
        <text x="0" y="4" class="btn-label stick-label" pointer-events="none">${isLeft ? 'L' : 'R'}</text>
      </g>
    </g>
  `;
}

function renderDPad(cx, cy, profile) {
  const b = profile.buttons;
  return `
    <g class="dpad-assembly">
      <circle cx="${cx}" cy="${cy}" r="42" class="dpad-well" />
      <!-- Arriba (12) -->
      <path d="M ${cx - 12} ${cy - 12} L ${cx - 12} ${cy - 35} Q ${cx} ${cy - 39} ${cx + 12} ${cy - 35} L ${cx + 12} ${cy - 12} Z"
        class="btn-shape dpad-btn" data-btn="12"><title>${b[12]?.name || 'Arriba'} (B12)</title></path>
      <!-- Abajo (13) -->
      <path d="M ${cx - 12} ${cy + 12} L ${cx - 12} ${cy + 35} Q ${cx} ${cy + 39} ${cx + 12} ${cy + 35} L ${cx + 12} ${cy + 12} Z"
        class="btn-shape dpad-btn" data-btn="13"><title>${b[13]?.name || 'Abajo'} (B13)</title></path>
      <!-- Izquierda (14) -->
      <path d="M ${cx - 12} ${cy - 12} L ${cx - 35} ${cy - 12} Q ${cx - 39} ${cy} ${cx - 35} ${cy + 12} L ${cx - 12} ${cy + 12} Z"
        class="btn-shape dpad-btn" data-btn="14"><title>${b[14]?.name || 'Izquierda'} (B14)</title></path>
      <!-- Derecha (15) -->
      <path d="M ${cx + 12} ${cy - 12} L ${cx + 35} ${cy - 12} Q ${cx + 39} ${cy} ${cx + 35} ${cy + 12} L ${cx + 12} ${cy + 12} Z"
        class="btn-shape dpad-btn" data-btn="15"><title>${b[15]?.name || 'Derecha'} (B15)</title></path>
      <rect x="${cx - 11}" y="${cy - 11}" width="22" height="22" rx="4" class="dpad-center" pointer-events="none" />
      <text x="${cx}" y="${cy - 21}" class="dpad-arrow" pointer-events="none">▲</text>
      <text x="${cx}" y="${cy + 27}" class="dpad-arrow" pointer-events="none">▼</text>
      <text x="${cx - 24}" y="${cy + 4}" class="dpad-arrow" pointer-events="none">◀</text>
      <text x="${cx + 24}" y="${cy + 4}" class="dpad-arrow" pointer-events="none">▶</text>
    </g>
  `;
}

function renderFaceButtons(cx, cy, profile) {
  const b = profile.buttons;
  const positions = [
    { idx: 3, x: cx, y: cy - 31 },     // Top (△ / Y / X / 4)
    { idx: 1, x: cx + 31, y: cy },     // Right (○ / B / A / 2)
    { idx: 0, x: cx, y: cy + 31 },     // Bottom (✕ / A / B / 1)
    { idx: 2, x: cx - 31, y: cy },     // Left (□ / X / Y / 3)
  ];

  return `
    <g class="face-buttons-assembly">
      <circle cx="${cx}" cy="${cy}" r="52" class="face-well" />
      ${positions.map(({ idx, x, y }) => {
        const info = b[idx] || { label: String(idx), name: `Botón ${idx}` };
        const colorAttr = info.color ? `style="--btn-tint: ${info.color}"` : '';
        const iconPath = getButtonIcon(profile.id, idx);
        const content = iconPath
          ? `<image href="${iconPath}" x="${x - 16}" y="${y - 16}" width="32" height="32" class="svg-btn-icon" pointer-events="none" />`
          : `<text x="${x}" y="${y + 5}" class="btn-label face-label" pointer-events="none">${info.label}</text>`;
        return `
          <g class="face-btn-group" ${colorAttr}>
            <circle cx="${x}" cy="${y}" r="16.5" class="btn-shape face-btn" data-btn="${idx}">
              <title>${info.name} (B${idx})</title>
            </circle>
            ${content}
          </g>
        `;
      }).join('')}
    </g>
  `;
}

function renderShoulders(profile) {
  const b = profile.buttons;
  const iconL2 = getButtonIcon(profile.id, 6);
  const iconL1 = getButtonIcon(profile.id, 4);
  const iconR2 = getButtonIcon(profile.id, 7);
  const iconR1 = getButtonIcon(profile.id, 5);
  return `
    <g class="shoulders-assembly">
      <!-- Gatillo Izquierdo (B6) con barra de presión analógica -->
      <g class="trigger-group">
        <rect x="120" y="18" width="84" height="32" rx="10" class="trigger-track" />
        <rect x="120" y="18" width="84" height="32" rx="10" class="trigger-fill" data-trigger-fill="6" />
        <rect x="120" y="18" width="84" height="32" rx="10" class="btn-shape trigger-hit" data-btn="6">
          <title>${b[6]?.name || 'L2 / LT'} (B6)</title>
        </rect>
        ${iconL2
          ? `<image href="${iconL2}" x="148" y="21" width="28" height="26" class="svg-btn-icon" pointer-events="none" />`
          : `<text x="162" y="38" class="btn-label shoulder-label" pointer-events="none">${b[6]?.label || 'L2'}</text>`}
        <text x="162" y="12" class="trigger-pct" data-trigger-pct="6">0%</text>
      </g>

      <!-- Bumper Izquierdo (B4) -->
      <rect x="115" y="58" width="94" height="22" rx="9" class="btn-shape bumper-btn" data-btn="4">
        <title>${b[4]?.name || 'L1 / LB'} (B4)</title>
      </rect>
      ${iconL1
        ? `<image href="${iconL1}" x="149" y="59" width="26" height="20" class="svg-btn-icon" pointer-events="none" />`
        : `<text x="162" y="73" class="btn-label shoulder-label" pointer-events="none">${b[4]?.label || 'L1'}</text>`}

      <!-- Gatillo Derecho (B7) con barra de presión analógica -->
      <g class="trigger-group">
        <rect x="436" y="18" width="84" height="32" rx="10" class="trigger-track" />
        <rect x="436" y="18" width="84" height="32" rx="10" class="trigger-fill" data-trigger-fill="7" />
        <rect x="436" y="18" width="84" height="32" rx="10" class="btn-shape trigger-hit" data-btn="7">
          <title>${b[7]?.name || 'R2 / RT'} (B7)</title>
        </rect>
        ${iconR2
          ? `<image href="${iconR2}" x="464" y="21" width="28" height="26" class="svg-btn-icon" pointer-events="none" />`
          : `<text x="478" y="38" class="btn-label shoulder-label" pointer-events="none">${b[7]?.label || 'R2'}</text>`}
        <text x="478" y="12" class="trigger-pct" data-trigger-pct="7">0%</text>
      </g>

      <!-- Bumper Derecho (B5) -->
      <rect x="431" y="58" width="94" height="22" rx="9" class="btn-shape bumper-btn" data-btn="5">
        <title>${b[5]?.name || 'R1 / RB'} (B5)</title>
      </rect>
      ${iconR1
        ? `<image href="${iconR1}" x="465" y="59" width="26" height="20" class="svg-btn-icon" pointer-events="none" />`
        : `<text x="478" y="73" class="btn-label shoulder-label" pointer-events="none">${b[5]?.label || 'R1'}</text>`}
    </g>
  `;
}

function renderShell(profileId) {
  switch (profileId) {
    case 'ps5':
      return `
        <!-- Carcasa DualSense PS5 (bicolor con luz LED lateral) -->
        <path d="M 110 92 Q 160 76 230 88 L 410 88 Q 480 76 530 92 C 570 112 595 200 582 296 C 572 364 522 390 486 356 L 444 292 Q 395 276 320 276 Q 245 276 196 292 L 154 356 C 118 390 68 364 58 296 C 45 200 70 112 110 92 Z" class="shell-body shell-ps5" />
        <path d="M 218 228 Q 320 212 422 228 L 444 292 Q 382 273 320 273 Q 258 273 196 292 Z" class="shell-trim-dark" />
        <line x1="234" y1="98" x2="226" y2="168" class="dualsense-led" />
        <line x1="406" y1="98" x2="414" y2="168" class="dualsense-led" />
      `;
    case 'ps4':
      return `
        <!-- Carcasa DualShock 4 -->
        <path d="M 115 95 Q 165 80 228 92 L 412 92 Q 475 80 525 95 C 562 115 588 205 574 295 C 564 360 515 384 480 348 L 442 288 Q 385 270 320 270 Q 255 270 198 288 L 160 348 C 125 384 76 360 66 295 C 52 205 78 115 115 95 Z" class="shell-body shell-ps4" />
      `;
    case 'ps3':
      return `
        <!-- Carcasa DualShock 3 / SIXAXIS -->
        <path d="M 115 95 Q 165 80 228 92 L 412 92 Q 475 80 525 95 C 562 115 588 205 574 295 C 564 360 515 384 480 348 L 442 288 Q 385 270 320 270 Q 255 270 198 288 L 160 348 C 125 384 76 360 66 295 C 52 205 78 115 115 95 Z" class="shell-body shell-ps3" />
        <!-- Indicador LED de jugador PS3 -->
        <rect x="292" y="96" width="56" height="8" rx="4" class="ps3-led-bar" />
        <circle cx="303" cy="100" r="2" class="ps3-led-on" />
        <circle cx="314" cy="100" r="2" class="ps3-led-off" />
        <circle cx="326" cy="100" r="2" class="ps3-led-off" />
        <circle cx="337" cy="100" r="2" class="ps3-led-off" />
      `;
    case 'xbox':
      return `
        <!-- Carcasa ergonómica Xbox -->
        <path d="M 122 92 Q 200 72 320 74 Q 440 72 518 92 C 565 112 595 205 578 302 C 566 366 512 382 476 340 L 434 282 Q 380 264 320 264 Q 260 264 206 282 L 164 340 C 128 382 74 366 62 302 C 45 205 75 112 122 92 Z" class="shell-body shell-xbox" />
      `;
    case 'wiiu-pro':
      return `
        <!-- Carcasa ancha Wii U Pro -->
        <path d="M 105 90 Q 210 68 320 70 Q 430 68 535 90 C 578 110 598 200 582 292 C 568 362 516 378 480 338 L 438 286 Q 380 268 320 268 Q 260 268 202 286 L 160 338 C 124 378 72 362 58 292 C 42 200 62 110 105 90 Z" class="shell-body shell-wiiu" />
      `;
    case 'switch-pro':
      return `
        <!-- Carcasa Nintendo Switch Pro -->
        <path d="M 120 94 Q 205 74 320 76 Q 435 74 520 94 C 564 115 590 205 574 298 C 562 362 510 380 474 338 L 434 284 Q 380 266 320 266 Q 260 266 206 284 L 166 338 C 130 380 78 362 66 298 C 50 205 76 115 120 94 Z" class="shell-body shell-switch" />
      `;
    default:
      return `
        <!-- Carcasa Universal PC -->
        <path d="M 116 94 Q 200 76 320 78 Q 440 76 524 94 C 566 115 590 204 574 296 C 562 360 512 378 476 338 L 436 284 Q 380 268 320 268 Q 260 268 204 284 L 164 338 C 128 378 78 360 66 296 C 50 204 74 115 116 94 Z" class="shell-body shell-generic" />
      `;
  }
}

function renderCenterControls(profile) {
  const b = profile.buttons;
  const id = profile.id;

  if (id === 'ps5' || id === 'ps4') {
    return `
      <!-- Touchpad Central (B17) -->
      <rect x="242" y="96" width="156" height="76" rx="12" class="btn-shape touchpad-btn" data-btn="17">
        <title>${b[17]?.name || 'Touchpad'} (B17)</title>
      </rect>
      <line x1="252" y1="101" x2="388" y2="101" class="lightbar-line" />
      <text x="320" y="138" class="btn-label center-subtle" pointer-events="none">TOUCHPAD</text>

      <!-- Create/Share (B8) & Options (B9) -->
      <rect x="206" y="106" width="22" height="36" rx="8" class="btn-shape pill-btn" data-btn="8">
        <title>${b[8]?.name} (B8)</title>
      </rect>
      <image href="${getButtonIcon(id, 8)}" x="208" y="115" width="18" height="18" class="svg-btn-icon" pointer-events="none" />
      <text x="217" y="156" class="mini-caption">${b[8]?.label}</text>

      <rect x="412" y="106" width="22" height="36" rx="8" class="btn-shape pill-btn" data-btn="9">
        <title>${b[9]?.name} (B9)</title>
      </rect>
      <image href="${getButtonIcon(id, 9)}" x="414" y="115" width="18" height="18" class="svg-btn-icon" pointer-events="none" />
      <text x="423" y="156" class="mini-caption">${b[9]?.label}</text>

      <!-- Botón PS (B16) -->
      <circle cx="320" cy="208" r="16" class="btn-shape home-btn" data-btn="16">
        <title>${b[16]?.name} (B16)</title>
      </circle>
      <image href="${getButtonIcon(id, 16)}" x="309" y="197" width="22" height="22" class="svg-btn-icon" pointer-events="none" />

      ${id === 'ps5' ? `
        <rect x="302" y="236" width="36" height="12" rx="6" class="btn-shape pill-btn" data-btn="18">
          <title>${b[18]?.name} (B18)</title>
        </rect>
        <text x="320" y="259" class="mini-caption">MUTE</text>
      ` : ''}
    `;
  }

  if (id === 'switch-pro') {
    return `
      <!-- Menos (B8), Más (B9), Home (B16), Captura (B17) -->
      <circle cx="256" cy="144" r="13" class="btn-shape small-round-btn" data-btn="8">
        <title>${b[8]?.name} (B8)</title>
      </circle>
      <text x="256" y="149" class="btn-label" pointer-events="none">−</text>

      <circle cx="384" cy="144" r="13" class="btn-shape small-round-btn" data-btn="9">
        <title>${b[9]?.name} (B9)</title>
      </circle>
      <text x="384" y="149" class="btn-label" pointer-events="none">+</text>

      <rect x="274" y="176" width="22" height="22" rx="4" class="btn-shape small-round-btn" data-btn="17">
        <title>${b[17]?.name} (B17)</title>
      </rect>
      <text x="285" y="191" class="btn-label mini-icon" pointer-events="none">▣</text>

      <circle cx="355" cy="187" r="14" class="btn-shape home-btn" data-btn="16">
        <title>${b[16]?.name} (B16)</title>
      </circle>
      <text x="355" y="191" class="btn-label mini-icon" pointer-events="none">⌂</text>
    `;
  }

  if (id === 'xbox') {
    return `
      <!-- Botón Guía Xbox (B16) -->
      <circle cx="320" cy="132" r="20" class="btn-shape home-btn xbox-guide" data-btn="16">
        <title>${b[16]?.name} (B16)</title>
      </circle>
      <text x="320" y="137" class="btn-label home-label" pointer-events="none">✕</text>

      <!-- View (B8), Menu (B9), Share (B17) -->
      <circle cx="264" cy="176" r="13" class="btn-shape small-round-btn" data-btn="8">
        <title>${b[8]?.name} (B8)</title>
      </circle>
      <text x="264" y="180" class="btn-label mini-icon" pointer-events="none">⧉</text>

      <circle cx="376" cy="176" r="13" class="btn-shape small-round-btn" data-btn="9">
        <title>${b[9]?.name} (B9)</title>
      </circle>
      <text x="376" y="180" class="btn-label mini-icon" pointer-events="none">☰</text>

      <rect x="307" y="198" width="26" height="16" rx="6" class="btn-shape pill-btn" data-btn="17">
        <title>${b[17]?.name} (B17)</title>
      </rect>
      <text x="320" y="227" class="mini-caption">SHARE</text>
    `;
  }

  // PS3, Wii U Pro, Genérico
  return `
    <rect x="246" y="164" width="38" height="16" rx="8" class="btn-shape pill-btn" data-btn="8">
      <title>${b[8]?.name} (B8)</title>
    </rect>
    <text x="265" y="193" class="mini-caption">${b[8]?.label || 'SELECT'}</text>

    <rect x="356" y="164" width="38" height="16" rx="8" class="btn-shape pill-btn" data-btn="9">
      <title>${b[9]?.name} (B9)</title>
    </rect>
    <text x="375" y="193" class="mini-caption">${b[9]?.label || 'START'}</text>

    <circle cx="320" cy="172" r="16" class="btn-shape home-btn" data-btn="16">
      <title>${b[16]?.name || 'Home'} (B16)</title>
    </circle>
    ${getButtonIcon(id, 16)
      ? `<image href="${getButtonIcon(id, 16)}" x="309" y="161" width="22" height="22" class="svg-btn-icon" pointer-events="none" />`
      : `<text x="320" y="176" class="btn-label home-label" pointer-events="none">${b[16]?.label || '●'}</text>`}
  `;
}

/**
 * Construye el SVG completo para un perfil dado.
 */
export function buildControllerSVG(profile) {
  const layout = profile.stickLayout; // 'symmetrical' | 'asymmetrical' | 'top-symmetrical'

  let leftControls = '';
  let rightControls = '';

  if (layout === 'symmetrical') {
    // PS3, PS4, PS5, Genérico: D-Pad arriba-izq, Face arriba-der, Sticks abajo
    leftControls = `
      ${renderDPad(160, 162, profile)}
      ${renderStick('left', 238, 240, 10, profile.buttons[10]?.name || 'Stick Izquierdo')}
    `;
    rightControls = `
      ${renderFaceButtons(480, 162, profile)}
      ${renderStick('right', 402, 240, 11, profile.buttons[11]?.name || 'Stick Derecho')}
    `;
  } else if (layout === 'asymmetrical') {
    // Xbox, Switch Pro: Stick Izq arriba-izq, D-Pad abajo-izq, Face arriba-der, Stick Der abajo-der
    leftControls = `
      ${renderStick('left', 162, 158, 10, profile.buttons[10]?.name || 'Stick Izquierdo')}
      ${renderDPad(236, 236, profile)}
    `;
    rightControls = `
      ${renderFaceButtons(478, 158, profile)}
      ${renderStick('right', 404, 236, 11, profile.buttons[11]?.name || 'Stick Derecho')}
    `;
  } else if (layout === 'top-symmetrical') {
    // Wii U Pro: Ambos sticks arriba, D-Pad abajo-izq, Face abajo-der
    leftControls = `
      ${renderStick('left', 162, 154, 10, profile.buttons[10]?.name || 'Stick Izquierdo')}
      ${renderDPad(224, 244, profile)}
    `;
    rightControls = `
      ${renderStick('right', 478, 154, 11, profile.buttons[11]?.name || 'Stick Derecho')}
      ${renderFaceButtons(416, 244, profile)}
    `;
  }

  return `
    <svg viewBox="0 0 640 390" class="controller-svg" style="--profile-accent: ${profile.accent}" role="img" aria-label="Esquema interactivo de ${profile.name}">
      <defs>
        <filter id="shell-shadow" x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#020617" flood-opacity="0.65" />
        </filter>
      </defs>
      ${renderShoulders(profile)}
      <g filter="url(#shell-shadow)">
        ${renderShell(profile.id)}
      </g>
      ${renderCenterControls(profile)}
      ${leftControls}
      ${rightControls}
    </svg>
  `;
}
