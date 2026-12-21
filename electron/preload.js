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
  onUpdateAvailable: (callback) => {
    ipcRenderer.on('update-available', (_event, data) => callback(data));
  },
  onPopupData: (callback) => {
    ipcRenderer.on('popup-data', (_event, data) => callback(data));
  },
});
