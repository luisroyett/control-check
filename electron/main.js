const { app, BrowserWindow, ipcMain, Menu, Tray, screen, nativeImage } = require('electron');
const path = require('path');

let mainWindow = null;
let popupWindow = null;
let tray = null;
let popupTimer = null;
let isQuitting = false;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

function createTrayIcon() {
  // Icono 16x16 PNG minimalista embebido (círculo cian/azul) para la bandeja de Windows
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <rect width="32" height="32" rx="8" fill="#09090b"/>
    <rect x="1.5" y="1.5" width="29" height="29" rx="7" fill="none" stroke="#38bdf8" stroke-width="2"/>
    <circle cx="11" cy="16" r="3" fill="#fafafa"/>
    <circle cx="21" cy="14" r="2" fill="#22c55e"/>
    <circle cx="21" cy="19" r="2" fill="#38bdf8"/>
  </svg>`;
  return nativeImage.createFromDataURL(`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`);
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 380,
    minHeight: 620,
    title: 'ControlRoyett — Verificador de Controles',
    backgroundColor: '#09090b',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false, // Mantiene lectura en tiempo real incluso minimizado o en segundo plano
    },
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'index.html'));

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      showFloatingPopup({
        type: 'connected',
        name: 'ControlRoyett en segundo plano',
        detectedLabel: 'Seguirá monitoreando tus controles en tiempo real',
        slot: 1,
        profileId: 'generic',
      });
    }
  });
}

function showFloatingPopup(payload) {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const popupWidth = 376;
  const popupHeight = 114;
  const x = width - popupWidth - 16;
  const y = height - popupHeight - 16;

  if (!popupWindow || popupWindow.isDestroyed()) {
    popupWindow = new BrowserWindow({
      width: popupWidth,
      height: popupHeight,
      x,
      y,
      frame: false,
      transparent: true,
      resizable: false,
      movable: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      focusable: false,
      show: false,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
      },
    });

    popupWindow.loadFile(path.join(__dirname, 'popup.html'));
    popupWindow.once('ready-to-show', () => {
      if (!popupWindow.isDestroyed()) {
        popupWindow.showInactive();
        popupWindow.webContents.send('popup-data', payload);
      }
    });
  } else {
    popupWindow.setBounds({ x, y, width: popupWidth, height: popupHeight });
    popupWindow.showInactive();
    popupWindow.webContents.send('popup-data', payload);
  }

  clearTimeout(popupTimer);
  popupTimer = setTimeout(() => {
    if (popupWindow && !popupWindow.isDestroyed()) {
      popupWindow.hide();
    }
  }, 4600);
}

function createTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('ControlRoyett — Monitoreo de controles activo');
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Abrir ControlRoyett',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        }
      },
    },
    {
      label: 'Probar Ventana Emergente',
      click: () => {
        showFloatingPopup({
          type: 'connected',
          name: 'PlayStation 5 (DualSense)',
          detectedLabel: 'Aviso emergente de prueba',
          slot: 1,
          profileId: 'ps5',
        });
      },
    },
    { type: 'separator' },
    {
      label: 'Salir',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

app.whenReady().then(() => {
  createMainWindow();
  createTray();

  ipcMain.on('controller-connected', (_event, payload) => {
    if (tray) {
      tray.setToolTip(`ControlRoyett — Conectado: ${payload.name || 'Control'}`);
    }
    showFloatingPopup({ ...payload, type: 'connected' });
  });

  ipcMain.on('controller-disconnected', (_event, payload) => {
    if (tray) {
      tray.setToolTip('ControlRoyett — Esperando control...');
    }
    showFloatingPopup({ ...payload, type: 'disconnected' });
  });

  ipcMain.on('test-popup', (_event, payload) => {
    showFloatingPopup({ ...payload, type: 'connected' });
  });

  ipcMain.on('open-main-window', () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
    if (popupWindow && !popupWindow.isDestroyed()) {
      popupWindow.hide();
    }
  });

  ipcMain.on('close-popup', () => {
    if (popupWindow && !popupWindow.isDestroyed()) {
      popupWindow.hide();
    }
  });
});

app.on('second-instance', () => {
  if (mainWindow) {
    if (!mainWindow.isVisible()) mainWindow.show();
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
});
