import path from "node:path";
import { app, BrowserWindow, dialog, ipcMain, shell } from "electron";
import {
  appSummary,
  createRecord,
  deleteRecord,
  exportBackup,
  importBackup,
  initializeDatabase,
  listRecords,
  setPassword,
  updateRecord,
  verifyPassword
} from "./database.js";

let mainWindow: BrowserWindow | null = null;

const isDev = Boolean(process.env.VITE_DEV_SERVER_URL);

function createWindow() {
  const preload = path.join(app.getAppPath(), "dist-electron", "preload.js");
  mainWindow = new BrowserWindow({
    width: 1480,
    height: 940,
    minWidth: 1180,
    minHeight: 760,
    backgroundColor: "#f5f7fb",
    title: "Ahmet Yusuf AI",
    webPreferences: {
      preload,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  if (isDev) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL!);
  } else {
    mainWindow.loadFile(path.join(app.getAppPath(), "dist", "index.html"));
  }
}

app.whenReady().then(() => {
  initializeDatabase(app.getPath("userData"));
  registerIpc();
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

function registerIpc() {
  ipcMain.handle("db:list", (_event, table: string, query?: string) => listRecords(table, query));
  ipcMain.handle("db:create", (_event, table: string, payload) => createRecord(table, payload));
  ipcMain.handle("db:update", (_event, table: string, id: string, patch) => updateRecord(table, id, patch));
  ipcMain.handle("db:delete", (_event, table: string, id: string) => deleteRecord(table, id));
  ipcMain.handle("app:summary", () => appSummary());
  ipcMain.handle("backup:export", (_event, encrypt?: boolean, password?: string) => exportBackup(Boolean(encrypt), password || ""));
  ipcMain.handle("backup:import", async () => {
    const result = await dialog.showOpenDialog({ filters: [{ name: "SQLite Backup", extensions: ["sqlite", "db"] }] });
    if (result.canceled || !result.filePaths[0]) return { ok: false };
    return importBackup(result.filePaths[0]);
  });
  ipcMain.handle("security:setPassword", (_event, password: string) => setPassword(password));
  ipcMain.handle("security:verifyPassword", (_event, password: string) => verifyPassword(password));
  ipcMain.handle("pdf:export", async () => {
    if (!mainWindow) throw new Error("Pencere hazir degil.");
    const result = await dialog.showSaveDialog(mainWindow, {
      title: "Raporu PDF Kaydet",
      defaultPath: "Ahmet_Yusuf_AI_Rapor.pdf",
      filters: [{ name: "PDF", extensions: ["pdf"] }]
    });
    if (result.canceled || !result.filePath) return { ok: false };
    const data = await mainWindow.webContents.printToPDF({
      printBackground: true,
      landscape: false,
      pageSize: "A4",
      margins: { marginType: "default" }
    });
    await import("node:fs/promises").then((fs) => fs.writeFile(result.filePath!, data));
    return { ok: true, path: result.filePath };
  });
  ipcMain.handle("path:open", (_event, filePath: string) => shell.showItemInFolder(filePath));
}
