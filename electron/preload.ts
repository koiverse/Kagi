import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  checkVault: () => ipcRenderer.invoke('vault:check'),
  createVault: (password: string, initialData: unknown) => ipcRenderer.invoke('vault:create', { password, initialData }),
  unlockVault: (password: string) => ipcRenderer.invoke('vault:unlock', password),
  saveVault: (password: string, data: unknown) => ipcRenderer.invoke('vault:save', { password, data }),
  deleteVault: () => ipcRenderer.invoke('vault:delete'),
  windowMinimize: () => ipcRenderer.invoke('window:minimize'),
  windowMaximize: () => ipcRenderer.invoke('window:maximize'),
  windowUnmaximize: () => ipcRenderer.invoke('window:unmaximize'),
  windowIsMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  windowToggleMaximize: () => ipcRenderer.invoke('window:toggleMaximize'),
  windowClose: () => ipcRenderer.invoke('window:close'),
})
