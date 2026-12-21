const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopAPI', {
  isDesktop: true,
  notifyControllerConnected: (payload) => ipcRenderer.send('controller-connected', payload),
  notifyControllerDisconnected: (payload) => ipcRenderer.send('controller-disconnected', payload),
  testPopup: (payload) => ipcRenderer.send('test-popup', payload),
  openMainWindow: () => ipcRenderer.send('open-main-window'),
  closePopup: () => ipcRenderer.send('close-popup'),
  openExternal: (url) => ipcRenderer.send('open-external', url),
  checkForUpdates: () => ipcRenderer.send('check-for-updates'),
  applyLiveUpdate: () => ipcRenderer.invoke('apply-live-update'),
  onUpdateAvailable: (callback) => {
    ipcRenderer.on('update-available', (_event, data) => callback(data));
  },
  onPopupData: (callback) => {
    ipcRenderer.on('popup-data', (_event, data) => callback(data));
  },
  // Overlay de mapeo sobre juegos + inyección de teclas en segundo plano
  toggleOverlay: () => ipcRenderer.send('toggle-overlay'),
  setOverlayVisible: (visible) => ipcRenderer.send('set-overlay-visible', Boolean(visible)),
  setKeyInjection: (enabled) => ipcRenderer.send('set-key-injection', Boolean(enabled)),
  sendInputSync: (payload) => ipcRenderer.send('input-sync', payload),
  sendMappingState: (payload) => ipcRenderer.send('mapping-state-update', payload),
  onOverlayData: (callback) => {
    ipcRenderer.on('overlay-data', (_event, data) => callback(data));
  },
  onOverlayVisibilityChanged: (callback) => {
    ipcRenderer.on('overlay-visibility-changed', (_event, visible) => callback(visible));
  },
});
