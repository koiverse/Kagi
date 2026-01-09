"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  checkVault: () => electron.ipcRenderer.invoke("vault:check"),
  createVault: (password, initialData) => electron.ipcRenderer.invoke("vault:create", { password, initialData }),
  unlockVault: (password) => electron.ipcRenderer.invoke("vault:unlock", password),
  saveVault: (password, data) => electron.ipcRenderer.invoke("vault:save", { password, data }),
  deleteVault: () => electron.ipcRenderer.invoke("vault:delete"),
  windowMinimize: () => electron.ipcRenderer.invoke("window:minimize"),
  windowMaximize: () => electron.ipcRenderer.invoke("window:maximize"),
  windowUnmaximize: () => electron.ipcRenderer.invoke("window:unmaximize"),
  windowIsMaximized: () => electron.ipcRenderer.invoke("window:isMaximized"),
  windowToggleMaximize: () => electron.ipcRenderer.invoke("window:toggleMaximize"),
  windowClose: () => electron.ipcRenderer.invoke("window:close")
});
