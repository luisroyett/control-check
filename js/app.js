import { CONTROLLER_PROFILES, detectControllerProfile, parseHardwareIds, getButtonIcon } from './controller-profiles.js?v=12';
import { buildControllerSVG } from './svg-schematics.js?v=12';
import { GamepadEngine } from './gamepad-engine.js?v=12';
import { SoundEngine } from './sound-engine.js?v=12';
import { MAPPING_PRESETS, loadMappingConfig, saveMappingConfig, resolveKeyCode, getKeyLabel, getKeyAction, getKeyVk } from './mapping-profiles.js?v=12';

const APP_VERSION = '1.1.1';
const APP_BUILD = 12;

const els = {
  statusPill: document.getElementById('status-pill'),
  statusText: document.getElementById('status-text'),
  pollingBadge: document.getElementById('polling-badge'),
  slotButtons: document.querySelectorAll('.slot-btn'),
  profileSelect: document.getElementById('profile-select'),
  detectedChip: document.getElementById('detected-chip'),
  simToggleBtn: document.getElementById('sim-toggle-btn'),
  soundToggleBtn: document.getElementById('sound-toggle-btn'),
  vibrateBtn: document.getElementById('vibrate-btn'),
  popupTestBtn: document.getElementById('popup-test-btn'),
  downloadAppBtn: document.getElementById('download-app-btn'),
  clearBtn: document.getElementById('clear-btn'),
  helpBtn: document.getElementById('help-btn'),
  helpModal: document.getElementById('help-modal'),
  closeHelpBtn: document.getElementById('close-help-btn'),
  svgStage: document.getElementById('svg-stage'),
  emptyOverlay: document.getElementById('empty-overlay'),
  activateSimOverlayBtn: document.getElementById('activate-sim-overlay-btn'),
  deadzoneSlider: document.getElementById('deadzone-slider'),
  deadzoneValue: document.getElementById('deadzone-value'),
  // Telemetry
  lxVal: document.getElementById('lx-val'),
  lyVal: document.getElementById('ly-val'),
  rxVal: document.getElementById('rx-val'),
  ryVal: document.getElementById('ry-val'),
  leftRadarDot: document.getElementById('left-radar-dot'),
  rightRadarDot: document.getElementById('right-radar-dot'),
  leftDriftBadge: document.getElementById('left-drift-badge'),
  rightDriftBadge: document.getElementById('right-drift-badge'),
  // Hardware info & raw matrix
  hwName: document.getElementById('hw-name'),
  hwIds: document.getElementById('hw-ids'),
  hwMapping: document.getElementById('hw-mapping'),
  rawButtonsGrid: document.getElementById('raw-buttons-grid'),
  rawAxesList: document.getElementById('raw-axes-list'),
  eventLog: document.getElementById('event-log'),
  toast: document.getElementById('toast'),
  updateBanner: document.getElementById('update-banner'),
  updateBannerText: document.getElementById('update-banner-text'),
  updateActionBtn: document.getElementById('update-action-btn'),
  updateDismissBtn: document.getElementById('update-dismiss-btn'),
  // Mapping & Overlay
  toggleOverlayBtn: document.getElementById('toggle-overlay-btn'),
  toggleInjectBtn: document.getElementById('toggle-inject-btn'),
  toggleMappingPanelBtn: document.getElementById('toggle-mapping-panel-btn'),
  mappingBody: document.getElementById('mapping-body'),
  mappingPresetSelect: document.getElementById('mapping-preset-select'),
  stickMapSelect: document.getElementById('stick-map-select'),
  rightStickMapSelect: document.getElementById('right-stick-map-select'),
  mappingGrid: document.getElementById('mapping-grid'),
};

let currentProfileId = 'ps5';
let manualOverride = 'auto';
let deadzone = 0.08;
let lastRawButtonCount = 0;
let lastRawAxisCount = 0;
let eventCount = 0;

const soundEngine = new SoundEngine();
let mappingConfig = loadMappingConfig();
let listeningBtnIndex = null;
let overlayActive = false;
let injectKeysActive = false;
let lastOverlayKey = '';
let lastInputKey = '';

function syncSoundButton() {
  if (!els.soundToggleBtn) return;
  els.soundToggleBtn.classList.toggle('active', soundEngine.enabled);
  els.soundToggleBtn.setAttribute('aria-pressed', String(soundEngine.enabled));
  els.soundToggleBtn.textContent = soundEngine.enabled ? '🔊 Sonido' : '🔇 Silencio';
}

function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => els.toast.classList.remove('visible'), 2800);
}

function renderSchematic(profileId) {
  const profile = CONTROLLER_PROFILES[profileId] || CONTROLLER_PROFILES.generic;
  currentProfileId = profile.id;
  els.svgStage.innerHTML = buildControllerSVG(profile);
  bindSimulationPointerEvents();
  renderMappingGrid();
}

function bindSimulationPointerEvents() {
  const svg = els.svgStage.querySelector('svg');
  if (!svg) return;

  // Botones clickeables en modo simulación
  svg.querySelectorAll('[data-btn]').forEach((el) => {
    const idx = Number(el.dataset.btn);
    const press = (e) => {
      if (!engine.simulationMode) return;
      e.preventDefault();
      engine.setSimButton(idx, true, 1);
    };
    const release = () => {
      if (!engine.simulationMode) return;
      engine.setSimButton(idx, false, 0);
    };
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointerleave', release);
  });

  // Joysticks arrastrables en modo simulación
  svg.querySelectorAll('[data-stick-zone]').forEach((zone) => {
    const side = zone.dataset.stickZone;
    const cx = Number(zone.dataset.centerX);
    const cy = Number(zone.dataset.centerY);
    let dragging = false;

    const updateFromPointer = (e) => {
      const rect = svg.getBoundingClientRect();
      const scaleX = 640 / rect.width;
      const scaleY = 390 / rect.height;
      const px = (e.clientX - rect.left) * scaleX;
      const py = (e.clientY - rect.top) * scaleY;
      const dx = (px - cx) / 22;
      const dy = (py - cy) / 22;
      const mag = Math.hypot(dx, dy);
      const nx = mag > 1 ? dx / mag : dx;
      const ny = mag > 1 ? dy / mag : dy;
      engine.setSimStick(side, nx, ny);
    };

    zone.addEventListener('pointerdown', (e) => {
      if (!engine.simulationMode) return;
      dragging = true;
      zone.setPointerCapture(e.pointerId);
      updateFromPointer(e);
    });
    zone.addEventListener('pointermove', (e) => {
      if (!dragging || !engine.simulationMode) return;
      updateFromPointer(e);
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      engine.setSimStick(side, 0, 0);
    };
    zone.addEventListener('pointerup', endDrag);
    zone.addEventListener('pointercancel', endDrag);
  });
}

function ensureRawMatrix(buttonCount, axisCount, profile) {
  if (buttonCount !== lastRawButtonCount || els.rawButtonsGrid.dataset.profileId !== profile.id) {
    lastRawButtonCount = buttonCount;
    els.rawButtonsGrid.dataset.profileId = profile.id;
    els.rawButtonsGrid.innerHTML = Array.from({ length: buttonCount }, (_, i) => {
      const info = profile.buttons[i];
      const shortLabel = info ? info.label : `B${i}`;
      const title = info ? `${info.name} (B${i})` : `Botón adicional B${i}`;
      const iconPath = getButtonIcon(profile.id, i);
      const labelHtml = iconPath
        ? `<img src="${iconPath}" class="prompt-icon" alt="${shortLabel}" />`
        : `<span class="raw-btn-lbl">${shortLabel}</span>`;
      return `
        <div class="raw-btn-cell" data-raw-btn="${i}" title="${title}">
          <span class="raw-btn-idx">B${i}</span>
          ${labelHtml}
          <span class="raw-btn-val">0.00</span>
        </div>
      `;
    }).join('');
  }

  if (axisCount !== lastRawAxisCount) {
    lastRawAxisCount = axisCount;
    const axisNames = ['Stick Izq X', 'Stick Izq Y', 'Stick Der X', 'Stick Der Y'];
    els.rawAxesList.innerHTML = Array.from({ length: axisCount }, (_, i) => `
      <div class="raw-axis-row" data-raw-axis="${i}">
        <span class="raw-axis-name">${axisNames[i] || `Eje ${i}`}</span>
        <div class="raw-axis-bar-bg">
          <div class="raw-axis-bar-fill" data-raw-axis-fill="${i}"></div>
        </div>
        <span class="raw-axis-val" data-raw-axis-val="${i}">0.000</span>
      </div>
    `).join('');
  }
}

function updateStickTelemetry(side, x, y) {
  const isLeft = side === 'left';
  const xEl = isLeft ? els.lxVal : els.rxVal;
  const yEl = isLeft ? els.lyVal : els.ryVal;
  const dotEl = isLeft ? els.leftRadarDot : els.rightRadarDot;
  const badgeEl = isLeft ? els.leftDriftBadge : els.rightDriftBadge;

  xEl.textContent = x.toFixed(3);
  yEl.textContent = y.toFixed(3);

  // Radar SVG (centro 50,50, radio máximo 38)
  dotEl.setAttribute('cx', (50 + x * 38).toFixed(1));
  dotEl.setAttribute('cy', (50 + y * 38).toFixed(1));

  const mag = Math.hypot(x, y);
  if (mag <= deadzone) {
    badgeEl.textContent = 'Centrado ✓';
    badgeEl.className = 'drift-badge ok';
  } else if (mag < 0.25) {
    badgeEl.textContent = 'Posible Drift ⚠';
    badgeEl.className = 'drift-badge warn';
  } else {
    badgeEl.textContent = 'En movimiento';
    badgeEl.className = 'drift-badge active';
  }
}

function updateVisuals(snapshot) {
  const svg = els.svgStage.querySelector('svg');
  if (!svg) return;

  const buttons = snapshot ? snapshot.buttons : [];
  const axes = snapshot ? snapshot.axes : [0, 0, 0, 0];

  // Botones en SVG
  svg.querySelectorAll('[data-btn]').forEach((el) => {
    const idx = Number(el.dataset.btn);
    const btn = buttons[idx];
    const active = Boolean(btn && (btn.pressed || btn.value > 0.1));
    el.classList.toggle('is-pressed', active);
  });

  // Gatillos analógicos (B6 y B7)
  [6, 7].forEach((idx) => {
    const val = buttons[idx]?.value || 0;
    const fill = svg.querySelector(`[data-trigger-fill="${idx}"]`);
    const pct = svg.querySelector(`[data-trigger-pct="${idx}"]`);
    if (fill) {
      fill.style.clipPath = `inset(0 ${(1 - val) * 100}% 0 0 round 10px)`;
      fill.style.opacity = val > 0.02 ? '1' : '0';
    }
    if (pct) {
      pct.textContent = `${Math.round(val * 100)}%`;
    }
  });

  // Joysticks en SVG
  const lx = axes[0] ?? 0;
  const ly = axes[1] ?? 0;
  const rx = axes[2] ?? 0;
  const ry = axes[3] ?? 0;

  const leftCap = svg.querySelector('[data-stick="left"]');
  const rightCap = svg.querySelector('[data-stick="right"]');
  if (leftCap) {
    const zone = svg.querySelector('[data-stick-zone="left"]');
    const cx = Number(zone.dataset.centerX);
    const cy = Number(zone.dataset.centerY);
    leftCap.setAttribute('transform', `translate(${(cx + lx * 20).toFixed(2)}, ${(cy + ly * 20).toFixed(2)})`);
  }
  if (rightCap) {
    const zone = svg.querySelector('[data-stick-zone="right"]');
    const cx = Number(zone.dataset.centerX);
    const cy = Number(zone.dataset.centerY);
    rightCap.setAttribute('transform', `translate(${(cx + rx * 20).toFixed(2)}, ${(cy + ry * 20).toFixed(2)})`);
  }

  // Telemetría numérica
  updateStickTelemetry('left', lx, ly);
  updateStickTelemetry('right', rx, ry);

  // Matriz cruda adaptable (cualquier cantidad de botones y ejes)
  const profile = CONTROLLER_PROFILES[currentProfileId] || CONTROLLER_PROFILES.generic;
  ensureRawMatrix(buttons.length, axes.length, profile);

  buttons.forEach((btn, i) => {
    const cell = els.rawButtonsGrid.querySelector(`[data-raw-btn="${i}"]`);
    if (!cell) return;
    const isPressed = btn.pressed || btn.value > 0.1;
    cell.classList.toggle('active', isPressed);
    cell.querySelector('.raw-btn-val').textContent = btn.value.toFixed(2);
  });

  axes.forEach((val, i) => {
    const fill = els.rawAxesList.querySelector(`[data-raw-axis-fill="${i}"]`);
    const label = els.rawAxesList.querySelector(`[data-raw-axis-val="${i}"]`);
    if (fill) {
      const pct = ((val + 1) / 2) * 100;
      fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    }
    if (label) {
      label.textContent = val.toFixed(3);
    }
  });

  // Actualizar celdas de mapeo y enviar estado al Overlay (solo cuando cambia)
  renderMappingActiveStates(buttons);
  if (window.desktopAPI?.isDesktop && overlayActive) {
    const items = [];
    const activeBits = [];
    const mapBtns = [0, 1, 2, 3, 4, 5, 6, 7, 12, 13, 14, 15];
    mapBtns.forEach((idx) => {
      const code = mappingConfig.buttons[idx];
      const isPressed = Boolean(buttons[idx] && (buttons[idx].pressed || buttons[idx].value > 0.1));
      if (isPressed) activeBits.push(idx);
      if (code) {
        items.push({
          btnLabel: profile.buttons[idx]?.label || `B${idx}`,
          keyLabel: getKeyLabel(code),
          active: isPressed,
        });
      }
    });
    const presetName = MAPPING_PRESETS[mappingConfig.presetId]?.name || 'Personalizado';
    const nextOverlayKey = `${profile.id}|${mappingConfig.presetId}|${injectKeysActive}|${activeBits.join(',')}`;
    if (nextOverlayKey !== lastOverlayKey) {
      lastOverlayKey = nextOverlayKey;
      window.desktopAPI.sendMappingState({
        controllerName: profile.shortName,
        presetName,
        injectKeys: injectKeysActive,
        items,
      });
    }
  }
}

function logButtonEvent(btnIndex, value, snapshot) {
  soundEngine.playButtonPress(btnIndex);
  const profile = CONTROLLER_PROFILES[currentProfileId] || CONTROLLER_PROFILES.generic;
  const info = profile.buttons[btnIndex];
  const label = info ? `${info.label} (${info.name})` : `Botón B${btnIndex}`;
  const iconPath = getButtonIcon(profile.id, btnIndex);
  const iconHtml = iconPath ? `<img src="${iconPath}" class="log-icon" alt="" />` : '';
  const time = new Date().toLocaleTimeString('es-ES', { hour12: false });

  eventCount += 1;
  const item = document.createElement('li');
  item.className = 'log-item';
  item.innerHTML = `
    <span class="log-time">${time}</span>
    ${iconHtml}
    <span class="log-btn">${label}</span>
    <span class="log-val">${Math.round(value * 100)}%</span>
  `;

  if (els.eventLog.querySelector('.log-empty')) {
    els.eventLog.innerHTML = '';
  }
  els.eventLog.prepend(item);
  while (els.eventLog.children.length > 25) {
    els.eventLog.lastElementChild.remove();
  }
}

const engine = new GamepadEngine({
  onConnectionChange: (slots, connectedPad, disconnectedPad) => {
    if (connectedPad) {
      const det = detectControllerProfile(connectedPad);
      showToast(`Conectado: ${det.detectedLabel}`);
      if (manualOverride === 'auto' && det.profile.id !== currentProfileId) {
        renderSchematic(det.profile.id);
      }
      if (window.desktopAPI?.isDesktop) {
        window.desktopAPI.notifyControllerConnected({
          name: det.profile.name,
          detectedLabel: det.detectedLabel,
          rawId: connectedPad.id,
          slot: connectedPad.index + 1,
          profileId: det.profile.id,
        });
      }
    } else if (disconnectedPad && window.desktopAPI?.isDesktop) {
      const det = detectControllerProfile(disconnectedPad);
      window.desktopAPI.notifyControllerDisconnected({
        name: det.profile.shortName,
        detectedLabel: 'Control desconectado',
        rawId: disconnectedPad.id,
        slot: disconnectedPad.index + 1,
        profileId: det.profile.id,
      });
    }
  },
  onButtonEvent: logButtonEvent,
  onFrame: ({ snapshot, slots, avgHz }) => {
    els.pollingBadge.textContent = `${avgHz} Hz`;

    // Actualizar barra de ranuras (Slots 1-4)
    els.slotButtons.forEach((btn, idx) => {
      const hasPad = Boolean(slots[idx]);
      btn.classList.toggle('connected', hasPad);
      btn.classList.toggle('active', idx === engine.activeSlot);
    });

    if (snapshot) {
      els.emptyOverlay.classList.add('hidden');
      const det = snapshot.source === 'hardware'
        ? detectControllerProfile(snapshot.rawGamepad)
        : { profile: CONTROLLER_PROFILES[manualOverride === 'auto' ? currentProfileId : manualOverride], detectedLabel: 'Modo Simulación Activo' };

      const targetProfileId = manualOverride === 'auto' ? det.profile.id : manualOverride;
      if (targetProfileId !== currentProfileId) {
        renderSchematic(targetProfileId);
      }

      els.statusPill.className = snapshot.source === 'hardware' ? 'status-pill online' : 'status-pill sim';
      els.statusText.textContent = snapshot.source === 'hardware'
        ? `Conectado: ${det.profile.shortName}`
        : `Simulación: ${CONTROLLER_PROFILES[currentProfileId].shortName}`;
      els.detectedChip.textContent = det.detectedLabel;

      const { vendor, product } = parseHardwareIds(snapshot.id);
      els.hwName.textContent = snapshot.id;
      els.hwIds.textContent = vendor && product ? `VID: ${vendor.toUpperCase()} · PID: ${product.toUpperCase()}` : 'USB / Bluetooth / Estándar';
      els.hwMapping.textContent = snapshot.mapping === 'standard' ? 'Estándar W3C' : 'Mapeo Personalizado / Genérico';
      els.vibrateBtn.disabled = !snapshot.hasVibration;
    } else {
      els.emptyOverlay.classList.remove('hidden');
      els.statusPill.className = 'status-pill waiting';
      els.statusText.textContent = 'Esperando control...';
      els.detectedChip.textContent = 'Sin señal';
      els.hwName.textContent = 'Ningún control activo';
      els.hwIds.textContent = '—';
      els.hwMapping.textContent = '—';
      els.vibrateBtn.disabled = true;
    }

    els.simToggleBtn.classList.toggle('active', engine.simulationMode);
    els.simToggleBtn.setAttribute('aria-pressed', String(engine.simulationMode));

    updateVisuals(snapshot);
  },
});

// Controles de interfaz (Heurística #3: Control y libertad del usuario)
els.profileSelect.addEventListener('change', (e) => {
  manualOverride = e.target.value;
  if (manualOverride !== 'auto') {
    renderSchematic(manualOverride);
  }
});

els.slotButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const slot = Number(btn.dataset.slot);
    engine.setActiveSlot(slot);
    lastRawButtonCount = 0;
    lastRawAxisCount = 0;
  });
});

if (els.soundToggleBtn) {
  syncSoundButton();
  els.soundToggleBtn.addEventListener('click', () => {
    const enabled = soundEngine.toggle();
    syncSoundButton();
    if (enabled) soundEngine.playButtonPress(0);
    showToast(enabled ? 'Sonido de botones activado' : 'Sonido silenciado');
  });
}

els.simToggleBtn.addEventListener('click', () => {
  engine.setSimulationMode(!engine.simulationMode);
  showToast(engine.simulationMode ? 'Modo Simulación activado: haz clic en botones o arrastra los joysticks' : 'Modo Simulación desactivado');
});

els.activateSimOverlayBtn.addEventListener('click', () => {
  engine.setSimulationMode(true);
});

els.vibrateBtn.addEventListener('click', async () => {
  const res = await engine.testVibration();
  showToast(res.ok ? 'Vibración enviada al control ✓' : res.reason);
});

els.clearBtn.addEventListener('click', () => {
  els.eventLog.innerHTML = '<li class="log-empty">Presiona botones del control para registrar eventos...</li>';
  engine.resetSimState();
  showToast('Historial reiniciado');
});

els.deadzoneSlider.addEventListener('input', (e) => {
  deadzone = Number(e.target.value);
  els.deadzoneValue.textContent = `${Math.round(deadzone * 100)}%`;
});

// Modal de ayuda (Heurística #10: Ayuda y documentación)
els.helpBtn.addEventListener('click', () => els.helpModal.showModal());
els.closeHelpBtn.addEventListener('click', () => els.helpModal.close());
els.helpModal.addEventListener('click', (e) => {
  if (e.target === els.helpModal) els.helpModal.close();
});

// Atajos de teclado (Heurística #7: Flexibilidad y eficiencia)
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (['1', '2', '3', '4'].includes(e.key)) {
    engine.setActiveSlot(Number(e.key) - 1);
  } else if (e.key.toLowerCase() === 'm') {
    engine.setSimulationMode(!engine.simulationMode);
  } else if (e.key.toLowerCase() === 'r') {
    els.clearBtn.click();
  } else if (e.key === '?') {
    els.helpModal.showModal();
  }
});

// Pestañas móviles (Adaptabilidad móvil estilo coss ui)
const mobileTabs = document.querySelectorAll('.mobile-tab');
const mobilePanels = document.querySelectorAll('.mobile-panel');
mobileTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.mobileTab;
    mobileTabs.forEach((t) => {
      const isMatch = t === tab;
      t.classList.toggle('active', isMatch);
      t.setAttribute('aria-selected', String(isMatch));
    });
    mobilePanels.forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.mobilePanel === target);
    });
  });
});

// Integración de ventana emergente en App de Escritorio Windows
if (window.desktopAPI?.isDesktop) {
  document.body.classList.add('is-desktop');
  document.querySelectorAll('.desktop-hide').forEach((el) => { el.hidden = true; });
  if (els.popupTestBtn) {
    els.popupTestBtn.hidden = false;
    els.popupTestBtn.addEventListener('click', () => {
      const profile = CONTROLLER_PROFILES[currentProfileId] || CONTROLLER_PROFILES.generic;
      window.desktopAPI.testPopup({
        name: profile.name,
        detectedLabel: `${profile.shortName} · Conexión activa en tiempo real`,
        slot: engine.activeSlot + 1,
        profileId: profile.id,
      });
    });
  }
}

// Sistema de aviso de nueva actualización (Web y App de Escritorio)
function showUpdateBanner({ text, actionLabel, onAction }) {
  if (!els.updateBanner) return;
  els.updateBannerText.textContent = text;
  els.updateActionBtn.textContent = actionLabel;
  els.updateActionBtn.onclick = onAction;
  els.updateBanner.hidden = false;
}

if (els.updateDismissBtn && els.updateBanner) {
  els.updateDismissBtn.addEventListener('click', () => {
    els.updateBanner.hidden = true;
  });
}

async function checkWebUpdates() {
  if (window.desktopAPI?.isDesktop) return;
  try {
    const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const remote = await res.json();
    const isNewBuild = Number(remote.build) > APP_BUILD || (remote.version && remote.version !== APP_VERSION);
    if (isNewBuild) {
      showUpdateBanner({
        text: `Nueva versión v${remote.version} disponible: ${remote.notes || 'Mejoras y correcciones listas.'}`,
        actionLabel: 'Actualizar ahora',
        onAction: () => {
          const url = new URL(window.location.href);
          url.searchParams.set('v', String(remote.build || Date.now()));
          window.location.replace(url.toString());
        },
      });
    }
  } catch {
    // Ignorar errores de red temporales
  }
}

if (window.desktopAPI?.isDesktop) {
  window.desktopAPI.onUpdateAvailable((info) => {
    if (info.mode === 'live-ota') {
      showUpdateBanner({
        text: `Nueva actualización (#${info.build}) lista: ${info.notes}`,
        actionLabel: 'Actualizar ahora',
        onAction: async () => {
          els.updateActionBtn.disabled = true;
          els.updateActionBtn.textContent = 'Actualizando...';
          const res = await window.desktopAPI.applyLiveUpdate();
          if (!res?.ok) {
            els.updateActionBtn.disabled = false;
            els.updateActionBtn.textContent = 'Reintentar';
            showToast('Error al actualizar: ' + (res?.error || 'sin conexión'));
          }
        },
      });
    } else {
      showUpdateBanner({
        text: `Nueva versión v${info.version} disponible para Windows.`,
        actionLabel: 'Descargar v' + info.version,
        onAction: () => window.desktopAPI.openExternal(info.downloadUrl),
      });
    }
  });
} else {
  checkWebUpdates();
  setInterval(checkWebUpdates, 3 * 60 * 1000);
}

// --- Interfaz de Mapeo de Controles y Overlay en Segundo Plano ---
const MAPPABLE_BUTTONS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

function renderMappingGrid() {
  if (!els.mappingGrid) return;
  const profile = CONTROLLER_PROFILES[currentProfileId] || CONTROLLER_PROFILES.generic;
  els.mappingGrid.innerHTML = MAPPABLE_BUTTONS.map((idx) => {
    const info = profile.buttons[idx] || { label: `B${idx}`, name: `Botón ${idx}` };
    const icon = getButtonIcon(profile.id, idx);
    const keyCode = mappingConfig.buttons[idx];
    const isListening = listeningBtnIndex === idx;
    const keyText = isListening ? 'Presiona tecla...' : getKeyLabel(keyCode);
    return `
      <button type="button" class="map-cell ${isListening ? 'listening' : ''}" data-map-btn="${idx}" title="Clic para reasignar ${info.name}">
        <span class="map-cell-left">
          ${icon ? `<img src="${icon}" alt="" />` : ''}
          <span>${info.label}</span>
        </span>
        <span class="map-key-badge">${keyText}</span>
      </button>
    `;
  }).join('');

  els.mappingGrid.querySelectorAll('[data-map-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      listeningBtnIndex = Number(btn.dataset.mapBtn);
      renderMappingGrid();
    });
  });
}

function renderMappingActiveStates(buttons) {
  if (!els.mappingGrid) return;
  els.mappingGrid.querySelectorAll('[data-map-btn]').forEach((cell) => {
    const idx = Number(cell.dataset.mapBtn);
    const b = buttons[idx];
    const active = Boolean(b && (b.pressed || b.value > 0.1));
    cell.classList.toggle('active', active);
  });
}

if (els.mappingPresetSelect && els.stickMapSelect) {
  els.mappingPresetSelect.value = MAPPING_PRESETS[mappingConfig.presetId] ? mappingConfig.presetId : 'custom';
  els.stickMapSelect.value = mappingConfig.stickMode || 'wasd';
  if (els.rightStickMapSelect) {
    els.rightStickMapSelect.value = mappingConfig.rightStickMode || 'mouse';
    els.rightStickMapSelect.addEventListener('change', (e) => {
      mappingConfig.rightStickMode = e.target.value;
      saveMappingConfig(mappingConfig);
    });
  }

  els.mappingPresetSelect.addEventListener('change', (e) => {
    const preset = MAPPING_PRESETS[e.target.value];
    if (preset) {
      mappingConfig = {
        presetId: preset.id,
        stickMode: preset.stickMode,
        rightStickMode: preset.rightStickMode || 'none',
        buttons: { ...preset.buttons },
      };
      els.stickMapSelect.value = preset.stickMode;
      if (els.rightStickMapSelect) els.rightStickMapSelect.value = mappingConfig.rightStickMode;
      saveMappingConfig(mappingConfig);
      renderMappingGrid();
      showToast(`Perfil aplicado: ${preset.name}`);
    }
  });

  els.stickMapSelect.addEventListener('change', (e) => {
    mappingConfig.stickMode = e.target.value;
    saveMappingConfig(mappingConfig);
  });
}

window.addEventListener('keydown', (e) => {
  if (listeningBtnIndex === null) return;
  e.preventDefault();
  e.stopPropagation();
  if (e.code === 'Escape') {
    listeningBtnIndex = null;
    renderMappingGrid();
    return;
  }
  const resolved = resolveKeyCode(e.code, e.key);
  if (resolved) {
    mappingConfig.buttons[listeningBtnIndex] = resolved;
    mappingConfig.presetId = 'custom';
    if (els.mappingPresetSelect) els.mappingPresetSelect.value = 'custom';
    saveMappingConfig(mappingConfig);
    showToast(`Botón B${listeningBtnIndex} asignado a ${getKeyLabel(resolved)}`);
  }
  listeningBtnIndex = null;
  renderMappingGrid();
}, true);

if (els.toggleMappingPanelBtn && els.mappingBody) {
  const savedHidden = localStorage.getItem('controlroyett_hide_mapping') === 'true';
  els.mappingBody.hidden = savedHidden;
  els.toggleMappingPanelBtn.textContent = savedHidden ? 'Mostrar Mapeo' : 'Ocultar Mapeo';
  els.toggleMappingPanelBtn.setAttribute('aria-expanded', String(!savedHidden));

  els.toggleMappingPanelBtn.addEventListener('click', () => {
    const nextHidden = !els.mappingBody.hidden;
    els.mappingBody.hidden = nextHidden;
    localStorage.setItem('controlroyett_hide_mapping', String(nextHidden));
    els.toggleMappingPanelBtn.textContent = nextHidden ? 'Mostrar Mapeo' : 'Ocultar Mapeo';
    els.toggleMappingPanelBtn.setAttribute('aria-expanded', String(!nextHidden));
  });
}

if (els.toggleOverlayBtn) {
  els.toggleOverlayBtn.addEventListener('click', () => {
    if (!window.desktopAPI?.isDesktop) {
      showToast('El Overlay sobre juegos funciona en la App de Escritorio (.exe)');
      return;
    }
    window.desktopAPI.toggleOverlay();
  });
}

if (els.toggleInjectBtn) {
  els.toggleInjectBtn.addEventListener('click', () => {
    if (!window.desktopAPI?.isDesktop) {
      showToast('El envío real de teclas al juego funciona en la App de Escritorio (.exe)');
      return;
    }
    injectKeysActive = !injectKeysActive;
    lastInputKey = '';
    lastOverlayKey = '';
    window.desktopAPI.setKeyInjection(injectKeysActive);
    els.toggleInjectBtn.classList.toggle('active', injectKeysActive);
    els.toggleInjectBtn.setAttribute('aria-pressed', String(injectKeysActive));
    els.toggleInjectBtn.textContent = injectKeysActive ? '⌨ Teclas al Juego: ON' : '⌨ Teclas al Juego: OFF';
    showToast(injectKeysActive ? 'Envío de teclas (125 Hz Win32) activado' : 'Envío de teclas desactivado');
  });
}

// Bucle dedicado de alta frecuencia (125 Hz / 8 ms) independiente del renderizado DOM
if (window.desktopAPI?.isDesktop && window.desktopAPI?.sendInputSync) {
  const MAP_BTN_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
  setInterval(() => {
    if (!injectKeysActive) return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads[engine.activeSlot];
    if (!gp) return;

    const activeVks = [];
    const activeMouse = [];
    for (let k = 0; k < MAP_BTN_INDICES.length; k++) {
      const idx = MAP_BTN_INDICES[k];
      const b = gp.buttons[idx];
      if (!b || (!b.pressed && b.value <= 0.1)) continue;
      const code = mappingConfig.buttons[idx];
      if (!code) continue;
      const action = getKeyAction(code);
      if (action?.vk) activeVks.push(action.vk);
      if (action?.mouse) activeMouse.push(action.mouse);
    }

    const lx = gp.axes[0] ?? 0;
    const ly = gp.axes[1] ?? 0;
    const rx = gp.axes[2] ?? 0;
    const ry = gp.axes[3] ?? 0;

    if (mappingConfig.stickMode !== 'none') {
      const isArrows = mappingConfig.stickMode === 'arrows';
      const thr = Math.max(0.22, deadzone);
      if (ly < -thr) activeVks.push(getKeyVk(isArrows ? 'ArrowUp' : 'KeyW'));
      if (ly > thr) activeVks.push(getKeyVk(isArrows ? 'ArrowDown' : 'KeyS'));
      if (lx < -thr) activeVks.push(getKeyVk(isArrows ? 'ArrowLeft' : 'KeyA'));
      if (lx > thr) activeVks.push(getKeyVk(isArrows ? 'ArrowRight' : 'KeyD'));
    }

    let mouseDelta = null;
    if (mappingConfig.rightStickMode === 'mouse') {
      const thr = Math.max(0.12, deadzone);
      const dx = Math.abs(rx) > thr ? Math.round(rx * 14) : 0;
      const dy = Math.abs(ry) > thr ? Math.round(ry * 14) : 0;
      if (dx !== 0 || dy !== 0) mouseDelta = { dx, dy };
    }

    const inputKey = `${activeVks.join(',')}|${activeMouse.join(',')}`;
    if (inputKey !== lastInputKey || mouseDelta !== null) {
      lastInputKey = inputKey;
      window.desktopAPI.sendInputSync({ activeVks, activeMouse, mouseDelta });
    }
  }, 8);
}

if (window.desktopAPI?.onOverlayVisibilityChanged) {
  window.desktopAPI.onOverlayVisibilityChanged((visible) => {
    overlayActive = Boolean(visible);
    if (els.toggleOverlayBtn) {
      els.toggleOverlayBtn.classList.toggle('active', overlayActive);
      els.toggleOverlayBtn.setAttribute('aria-pressed', String(overlayActive));
      els.toggleOverlayBtn.textContent = overlayActive ? '👁 Ocultar Overlay' : '👁 Mostrar Overlay';
    }
  });
}

renderMappingGrid();

// Inicialización
renderSchematic('ps5');
engine.start();
