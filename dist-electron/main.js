"use strict";
const electron = require("electron");
const path = require("node:path");
const fs = require("node:fs/promises");
const crypto = require("node:crypto");
process.env.DIST = path.join(__dirname, "../dist");
process.env.VITE_PUBLIC = electron.app.isPackaged ? process.env.DIST : path.join(process.env.DIST, "../public");
let win;
const VAULT_FILE = "kagi-vault.enc";
const ALGORITHM = "aes-256-gcm";
function createWindow() {
  const iconPath = path.join(__dirname, "../public/icon.ico");
  win = new electron.BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    icon: iconPath,
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      devTools: !electron.app.isPackaged
    },
    backgroundColor: "#0c0d0f",
    show: false
  });
  win.on("ready-to-show", () => {
    win?.show();
  });
  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(process.env.DIST || "", "index.html"));
  }
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https:")) electron.shell.openExternal(url);
    return { action: "deny" };
  });
}
electron.ipcMain.handle("window:minimize", () => {
  const w = electron.BrowserWindow.getFocusedWindow();
  w?.minimize();
});
electron.ipcMain.handle("window:maximize", () => {
  const w = electron.BrowserWindow.getFocusedWindow();
  if (w && !w.isMaximized()) w.maximize();
});
electron.ipcMain.handle("window:unmaximize", () => {
  const w = electron.BrowserWindow.getFocusedWindow();
  if (w && w.isMaximized()) w.unmaximize();
});
electron.ipcMain.handle("window:isMaximized", () => {
  const w = electron.BrowserWindow.getFocusedWindow();
  return w?.isMaximized() ?? false;
});
electron.ipcMain.handle("window:toggleMaximize", () => {
  const w = electron.BrowserWindow.getFocusedWindow();
  if (!w) return false;
  if (w.isMaximized()) w.unmaximize();
  else w.maximize();
  return w.isMaximized();
});
electron.ipcMain.handle("window:close", () => {
  const w = electron.BrowserWindow.getFocusedWindow();
  w?.close();
});
electron.app.on("window-all-closed", () => {
  win = null;
  if (process.platform !== "darwin") electron.app.quit();
});
electron.app.on("activate", () => {
  if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
});
electron.app.whenReady().then(createWindow);
function getVaultPath() {
  return path.join(electron.app.getPath("userData"), VAULT_FILE);
}
function deriveKey(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 1e5, 32, "sha256");
}
electron.ipcMain.handle("vault:check", async () => {
  try {
    await fs.access(getVaultPath());
    return true;
  } catch {
    return false;
  }
});
electron.ipcMain.handle("vault:create", async (_, { password, initialData }) => {
  if (!password || typeof password !== "string") throw new Error("Invalid password");
  const salt = crypto.randomBytes(16);
  const key = deriveKey(password, salt);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const jsonStr = JSON.stringify(initialData);
  let encrypted = cipher.update(jsonStr, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag();
  const payload = {
    salt: salt.toString("hex"),
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
    data: encrypted
  };
  await fs.writeFile(getVaultPath(), JSON.stringify(payload), "utf8");
  return true;
});
electron.ipcMain.handle("vault:unlock", async (_, password) => {
  try {
    const fileContent = await fs.readFile(getVaultPath(), "utf8");
    const { salt, iv, authTag, data } = JSON.parse(fileContent);
    const key = deriveKey(password, Buffer.from(salt, "hex"));
    const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(iv, "hex"));
    decipher.setAuthTag(Buffer.from(authTag, "hex"));
    let decrypted = decipher.update(data, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return JSON.parse(decrypted);
  } catch (error) {
    console.error("Unlock failed:", error);
    throw new Error("Invalid password or corrupted vault");
  }
});
electron.ipcMain.handle("vault:save", async (_, { password, data }) => {
  const salt = crypto.randomBytes(16);
  const key = deriveKey(password, salt);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const jsonStr = JSON.stringify(data);
  let encrypted = cipher.update(jsonStr, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag();
  const payload = {
    salt: salt.toString("hex"),
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
    data: encrypted
  };
  await fs.writeFile(getVaultPath(), JSON.stringify(payload), "utf8");
  return true;
});
electron.ipcMain.handle("vault:delete", async () => {
  try {
    await fs.rm(getVaultPath(), { force: true });
    return true;
  } catch {
    return false;
  }
});
