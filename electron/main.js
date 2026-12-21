const { app, BrowserWindow, ipcMain, Menu, Tray, screen, nativeImage, shell, globalShortcut } = require('electron');
const https = require('https');
const path = require('path');
const { WindowsInputInjector } = require('./input-injector');

let mainWindow = null;
let popupWindow = null;
let overlayWindow = null;
let tray = null;
let popupTimer = null;
let isQuitting = false;
let overlayVisible = false;
let lastNotifiedVersion = null;
const inputInjector = new WindowsInputInjector();

function compareSemver(a = '0.0.0', b = '0.0.0') {
  const pa = String(a).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1;
    if ((pa[i] || 0) < (pb[i] || 0)) return -1;
  }
  return 0;
}

function checkGitHubRelease() {
  const req = https.get(
    'https://api.github.com/repos/luisroyett/control-check/releases/latest',
    {
      headers: {
        'User-Agent': 'ControlRoyett-Desktop',
        Accept: 'application/vnd.github+json',
      },
      timeout: 8000,
    },
    (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return;
      }
      let raw = '';
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        try {
          const data = JSON.parse(raw);
          const latestTag = (data.tag_name || '').replace(/^v/i, '');
          const currentVer = app.getVersion();
          if (latestTag && compareSemver(latestTag, currentVer) > 0) {
            const exeAsset = (data.assets || []).find((a) => a.name.endsWith('.exe'));
            const downloadUrl = exeAsset?.browser_download_url || data.html_url || 'https://github.com/luisroyett/control-check/releases/latest';
            const payload = {
              version: latestTag,
              currentVersion: currentVer,
              notes: data.name || `Nueva versión ${latestTag} disponible`,
              downloadUrl,
            };
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.send('update-available', payload);
            }
            if (lastNotifiedVersion !== latestTag) {
              lastNotifiedVersion = latestTag;
              showFloatingPopup({
                type: 'update',
                version: latestTag,
                name: `ControlRoyett v${latestTag} disponible`,
                detectedLabel: 'Haz clic para descargar la nueva actualización',
                profileId: 'generic',
              });
            }
          }
        } catch {
          // Ignorar errores de parseo en red
        }
      });
    }
  );
  req.on('error', () => {});
  req.end();
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
}

function createTrayIcon() {
  const iconPath = path.join(__dirname, '..', 'assets', 'logo.png');
  return nativeImage.createFromPath(iconPath).resize({ width: 32, height: 32, quality: 'best' });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 380,
    minHeight: 620,
    title: 'ControlRoyett — Verificador de Controles',
    icon: path.join(__dirname, '..', 'assets', 'logo.png'),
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
  mainWindow.webContents.once('did-finish-load', () => {
    checkGitHubRelease();
  });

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

function ensureOverlayWindow() {
  if (overlayWindow && !overlayWindow.isDestroyed()) return overlayWindow;

  const { width } = screen.getPrimaryDisplay().workAreaSize;
  const ovWidth = 340;
  const ovHeight = 270;

  overlayWindow = new BrowserWindow({
    width: ovWidth,
    height: ovHeight,
    x: Math.max(12, width - ovWidth - 16),
    y: 16,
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

  overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  overlayWindow.setIgnoreMouseEvents(true, { forward: true });
  overlayWindow.loadFile(path.join(__dirname, 'overlay.html'));
  return overlayWindow;
}

function setOverlayVisibility(visible) {
  overlayVisible = Boolean(visible);
  const win = ensureOverlayWindow();
  if (overlayVisible) {
    win.showInactive();
  } else if (!win.isDestroyed()) {
    win.hide();
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('overlay-visibility-changed', overlayVisible);
  }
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
      label: 'Mostrar / Ocultar Mapeo (Ctrl+Shift+M)',
      click: () => {
        setOverlayVisibility(!overlayVisible);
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

  ipcMain.on('open-external', (_event, url) => {
    if (typeof url === 'string' && url.startsWith('https://')) {
      shell.openExternal(url);
    }
  });

  ipcMain.on('check-for-updates', () => {
    checkGitHubRelease();
  });

  ipcMain.on('toggle-overlay', () => {
    setOverlayVisibility(!overlayVisible);
  });

  ipcMain.on('set-overlay-visible', (_event, visible) => {
    setOverlayVisibility(visible);
  });

  ipcMain.on('set-key-injection', (_event, enabled) => {
    inputInjector.setEnabled(enabled);
  });

  ipcMain.on('mapping-state-update', (_event, payload) => {
    if (overlayVisible && overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.webContents.send('overlay-data', payload);
    }
    if (payload && Array.isArray(payload.activeVks)) {
      inputInjector.syncPressedVks(payload.activeVks);
    }
  });

  globalShortcut.register('CommandOrControl+Shift+M', () => {
    setOverlayVisibility(!overlayVisible);
  });

  setInterval(checkGitHubRelease, 15 * 60 * 1000);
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
  globalShortcut.unregisterAll();
  inputInjector.dispose();
});
