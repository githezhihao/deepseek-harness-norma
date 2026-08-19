import { contextBridge, ipcRenderer } from 'electron';
contextBridge.exposeInMainWorld('dshDesktop', {
    getRuntimeInfo: () => ipcRenderer.invoke('desktop:runtime-info'),
    getSidecarStatus: () => ipcRenderer.invoke('desktop:sidecar-status'),
    chooseFiles: (options) => ipcRenderer.invoke('desktop:choose-files', options),
    revealInFinder: (path) => ipcRenderer.invoke('desktop:reveal-in-finder', path),
    showNotification: (input) => ipcRenderer.invoke('desktop:notify', input),
    openExternal: (url) => ipcRenderer.invoke('desktop:open-external', url),
    requestShutdown: () => ipcRenderer.invoke('desktop:shutdown'),
});
//# sourceMappingURL=preload.js.map