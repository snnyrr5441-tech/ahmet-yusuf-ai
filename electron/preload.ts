import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("ahmetAI", {
  list: (table: string, query?: string) => ipcRenderer.invoke("db:list", table, query),
  create: (table: string, payload: unknown) => ipcRenderer.invoke("db:create", table, payload),
  update: (table: string, id: string, patch: unknown) => ipcRenderer.invoke("db:update", table, id, patch),
  delete: (table: string, id: string) => ipcRenderer.invoke("db:delete", table, id),
  summary: () => ipcRenderer.invoke("app:summary"),
  exportBackup: (encrypt?: boolean, password?: string) => ipcRenderer.invoke("backup:export", encrypt, password),
  importBackup: () => ipcRenderer.invoke("backup:import"),
  setPassword: (password: string) => ipcRenderer.invoke("security:setPassword", password),
  verifyPassword: (password: string) => ipcRenderer.invoke("security:verifyPassword", password),
  exportPdf: () => ipcRenderer.invoke("pdf:export"),
  openPath: (filePath: string) => ipcRenderer.invoke("path:open", filePath)
});
