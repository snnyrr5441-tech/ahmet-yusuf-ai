import type { AppSummary, DataRecord, TableName } from "../types";

const memoryKey = "ahmet-yusuf-ai-local";

function readStore(): Record<string, DataRecord[]> {
  try {
    return JSON.parse(localStorage.getItem(memoryKey) || "{}");
  } catch {
    return {};
  }
}

function writeStore(store: Record<string, DataRecord[]>) {
  localStorage.setItem(memoryKey, JSON.stringify(store));
}

function stamp() {
  return new Date().toISOString();
}

export const api = {
  async list(table: TableName, query = ""): Promise<DataRecord[]> {
    if (window.ahmetAI) return window.ahmetAI.list(table, query);
    const rows = readStore()[table] || [];
    const q = query.toLocaleLowerCase("tr-TR");
    return rows
      .filter((row) => JSON.stringify(row).toLocaleLowerCase("tr-TR").includes(q))
      .sort((a, b) => b.date.localeCompare(a.date) || b.updatedAt.localeCompare(a.updatedAt));
  },
  async create(table: TableName, payload: Partial<DataRecord>): Promise<DataRecord> {
    if (window.ahmetAI) return window.ahmetAI.create(table, payload);
    const store = readStore();
    const record: DataRecord = {
      id: crypto.randomUUID(),
      title: payload.title || "Yeni kayıt",
      status: payload.status || "aktif",
      score: Number(payload.score || 0),
      date: payload.date || stamp().slice(0, 10),
      tags: payload.tags || [],
      payload: payload.payload || {},
      createdAt: stamp(),
      updatedAt: stamp()
    };
    store[table] = [record, ...(store[table] || [])];
    writeStore(store);
    return record;
  },
  async update(table: TableName, id: string, patch: Partial<DataRecord>): Promise<DataRecord> {
    if (window.ahmetAI) return window.ahmetAI.update(table, id, patch);
    const store = readStore();
    const rows = store[table] || [];
    const index = rows.findIndex((row) => row.id === id);
    if (index < 0) throw new Error("Kayıt bulunamadı.");
    rows[index] = { ...rows[index], ...patch, payload: { ...rows[index].payload, ...(patch.payload || {}) }, updatedAt: stamp() };
    writeStore(store);
    return rows[index];
  },
  async delete(table: TableName, id: string) {
    if (window.ahmetAI) return window.ahmetAI.delete(table, id);
    const store = readStore();
    store[table] = (store[table] || []).filter((row) => row.id !== id);
    writeStore(store);
    return { ok: true };
  },
  async summary(): Promise<AppSummary> {
    if (window.ahmetAI) return window.ahmetAI.summary();
    const store = readStore();
    const modules = Object.entries(store).map(([table, rows]) => ({
      table: table as TableName,
      count: rows.length,
      avgScore: rows.length ? Math.round(rows.reduce((sum, row) => sum + row.score, 0) / rows.length) : 0
    }));
    const active = modules.filter((item) => item.count > 0);
    return {
      totalCount: modules.reduce((sum, item) => sum + item.count, 0),
      overallScore: active.length ? Math.round(active.reduce((sum, item) => sum + item.avgScore, 0) / active.length) : 0,
      modules
    };
  },
  async exportBackup(encrypt = false, password = "") {
    if (window.ahmetAI) return window.ahmetAI.exportBackup(encrypt, password);
    const blob = new Blob([localStorage.getItem(memoryKey) || "{}"], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ahmet-yusuf-ai-yedek-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    return { path: a.download };
  },
  async importBackup() {
    if (window.ahmetAI) return window.ahmetAI.importBackup();
    return { ok: false };
  },
  async exportPdf() {
    if (window.ahmetAI) return window.ahmetAI.exportPdf();
    window.print();
    return { ok: true };
  }
};
