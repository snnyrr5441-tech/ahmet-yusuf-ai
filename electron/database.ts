import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import Database from "better-sqlite3";

export const TABLES = [
  "child_profiles",
  "school_subjects",
  "homework",
  "exams",
  "grades",
  "attendance",
  "teacher_notes",
  "emotional_logs",
  "character_logs",
  "health_logs",
  "sports_logs",
  "reading_logs",
  "technology_logs",
  "finance_logs",
  "family_activities",
  "goals",
  "habits",
  "reports",
  "calendar_events",
  "rewards",
  "parent_notes",
  "backups",
  "settings"
] as const;

export type TableName = (typeof TABLES)[number];

export type DataRecord = {
  id: string;
  title: string;
  status: string;
  score: number;
  date: string;
  tags: string[];
  payload: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

type DbRow = Omit<DataRecord, "tags" | "payload"> & {
  tags: string;
  payload: string;
};

let db: Database.Database | null = null;
let dbPath = "";
let backupDir = "";

const requiredSettings = [
  ["theme", "light"],
  ["ai_mode", "offline"],
  ["privacy_acknowledged", "true"],
  ["app_password_hash", ""],
  ["database_location", ""],
  ["daily_screen_limit_minutes", "90"],
  ["weekly_backup_enabled", "true"]
];

function now() {
  return new Date().toISOString();
}

function ensureTableName(table: string): asserts table is TableName {
  if (!TABLES.includes(table as TableName)) {
    throw new Error(`Gecersiz tablo: ${table}`);
  }
}

function serialize(value: unknown) {
  return JSON.stringify(value ?? {});
}

function parseRow(row: DbRow): DataRecord {
  return {
    ...row,
    tags: row.tags ? JSON.parse(row.tags) : [],
    payload: row.payload ? JSON.parse(row.payload) : {}
  };
}

export function initializeDatabase(userDataPath: string) {
  const appDir = path.join(userDataPath, "Ahmet Yusuf AI");
  fs.mkdirSync(appDir, { recursive: true });
  backupDir = path.join(appDir, "backups");
  fs.mkdirSync(backupDir, { recursive: true });
  dbPath = path.join(appDir, "ahmet-yusuf-ai.sqlite");
  db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  for (const table of TABLES) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS ${table} (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'aktif',
        score INTEGER NOT NULL DEFAULT 0,
        date TEXT NOT NULL,
        tags TEXT NOT NULL DEFAULT '[]',
        payload TEXT NOT NULL DEFAULT '{}',
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_${table}_date ON ${table}(date);
      CREATE INDEX IF NOT EXISTS idx_${table}_status ON ${table}(status);
    `);
  }

  const insertSetting = db.prepare(`
    INSERT OR IGNORE INTO settings (id, title, status, score, date, tags, payload, createdAt, updatedAt)
    VALUES (@id, @title, 'aktif', 0, @date, '[]', @payload, @createdAt, @updatedAt)
  `);
  const stamp = now();
  for (const [key, value] of requiredSettings) {
    insertSetting.run({
      id: key,
      title: key,
      date: stamp.slice(0, 10),
      payload: serialize({ key, value }),
      createdAt: stamp,
      updatedAt: stamp
    });
  }

  seedReferenceSubjects();
  return { dbPath, backupDir };
}

function getDb() {
  if (!db) {
    throw new Error("Veritabani henuz baslatilmadi.");
  }
  return db;
}

function seedReferenceSubjects() {
  const database = getDb();
  const count = database.prepare("SELECT COUNT(*) as count FROM school_subjects").get() as { count: number };
  if (count.count > 0) return;
  const subjects = ["Türkçe", "Matematik", "Fen Bilimleri", "Sosyal Bilgiler", "İngilizce", "Din Kültürü", "Bilişim Teknolojileri"];
  const stmt = database.prepare(`
    INSERT INTO school_subjects (id, title, status, score, date, tags, payload, createdAt, updatedAt)
    VALUES (@id, @title, 'aktif', 50, @date, @tags, @payload, @createdAt, @updatedAt)
  `);
  const stamp = now();
  for (const title of subjects) {
    stmt.run({
      id: crypto.randomUUID(),
      title,
      date: stamp.slice(0, 10),
      tags: serialize(["ders", "zorunlu"]),
      payload: serialize({ haftalikHedefDakika: 60, notlar: "" }),
      createdAt: stamp,
      updatedAt: stamp
    });
  }
}

export function listRecords(table: string, query = "") {
  ensureTableName(table);
  const database = getDb();
  const like = `%${query.toLocaleLowerCase("tr-TR")}%`;
  const rows = database
    .prepare(
      `SELECT * FROM ${table}
       WHERE lower(title) LIKE lower(@like)
          OR lower(status) LIKE lower(@like)
          OR lower(tags) LIKE lower(@like)
          OR lower(payload) LIKE lower(@like)
       ORDER BY date DESC, updatedAt DESC`
    )
    .all({ like }) as DbRow[];
  return rows.map(parseRow);
}

export function createRecord(table: string, input: Partial<DataRecord>) {
  ensureTableName(table);
  const database = getDb();
  const stamp = now();
  const record = {
    id: crypto.randomUUID(),
    title: String(input.title || "Yeni kayıt"),
    status: String(input.status || "aktif"),
    score: Number(input.score || 0),
    date: String(input.date || stamp.slice(0, 10)),
    tags: serialize(input.tags || []),
    payload: serialize(input.payload || {}),
    createdAt: stamp,
    updatedAt: stamp
  };
  database
    .prepare(
      `INSERT INTO ${table} (id, title, status, score, date, tags, payload, createdAt, updatedAt)
       VALUES (@id, @title, @status, @score, @date, @tags, @payload, @createdAt, @updatedAt)`
    )
    .run(record);
  return getRecord(table, record.id);
}

export function getRecord(table: string, id: string) {
  ensureTableName(table);
  const row = getDb().prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as DbRow | undefined;
  return row ? parseRow(row) : null;
}

export function updateRecord(table: string, id: string, patch: Partial<DataRecord>) {
  ensureTableName(table);
  const existing = getRecord(table, id);
  if (!existing) throw new Error("Kayit bulunamadi.");
  const merged = {
    ...existing,
    ...patch,
    tags: serialize(patch.tags ?? existing.tags),
    payload: serialize({ ...existing.payload, ...(patch.payload || {}) }),
    updatedAt: now()
  };
  getDb()
    .prepare(
      `UPDATE ${table}
       SET title=@title, status=@status, score=@score, date=@date, tags=@tags, payload=@payload, updatedAt=@updatedAt
       WHERE id=@id`
    )
    .run({ ...merged, id });
  return getRecord(table, id);
}

export function deleteRecord(table: string, id: string) {
  ensureTableName(table);
  getDb().prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
  return { ok: true };
}

export function appSummary() {
  const database = getDb();
  const tables = TABLES.filter((table) => table !== "settings" && table !== "backups");
  const summary = tables.map((table) => {
    const row = database.prepare(`SELECT COUNT(*) as count, AVG(score) as avgScore FROM ${table}`).get() as {
      count: number;
      avgScore: number | null;
    };
    return { table, count: row.count, avgScore: Math.round(row.avgScore || 0) };
  });
  const totalCount = summary.reduce((sum, item) => sum + item.count, 0);
  const avg = summary.filter((item) => item.count > 0).reduce((sum, item) => sum + item.avgScore, 0);
  const active = summary.filter((item) => item.count > 0).length || 1;
  return {
    dbPath,
    backupDir,
    totalCount,
    overallScore: Math.round(avg / active),
    modules: summary
  };
}

export function exportBackup(encrypt = false, password = "") {
  const database = getDb();
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const target = path.join(backupDir, `ahmet-yusuf-ai-backup-${stamp}${encrypt ? ".enc" : ".sqlite"}`);
  database.pragma("wal_checkpoint(FULL)");
  if (!encrypt) {
    fs.copyFileSync(dbPath, target);
  } else {
    if (!password) throw new Error("Sifreli yedek icin parola gerekli.");
    const data = fs.readFileSync(dbPath);
    const salt = crypto.randomBytes(16);
    const iv = crypto.randomBytes(12);
    const key = crypto.scryptSync(password, salt, 32);
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
    const tag = cipher.getAuthTag();
    fs.writeFileSync(target, Buffer.concat([Buffer.from("AYAI1"), salt, iv, tag, encrypted]));
  }
  createRecord("backups", {
    title: path.basename(target),
    status: encrypt ? "şifreli" : "normal",
    score: 100,
    date: now().slice(0, 10),
    tags: ["yedek"],
    payload: { path: target, encrypted: encrypt }
  });
  return { path: target };
}

export function importBackup(sourcePath: string) {
  if (!fs.existsSync(sourcePath)) throw new Error("Yedek dosyasi bulunamadi.");
  getDb().close();
  fs.copyFileSync(sourcePath, dbPath);
  db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  return { ok: true, dbPath };
}

export function setPassword(password: string) {
  const hash = password ? crypto.createHash("sha256").update(password).digest("hex") : "";
  updateRecord("settings", "app_password_hash", { payload: { key: "app_password_hash", value: hash } });
  return { ok: true, enabled: Boolean(password) };
}

export function verifyPassword(password: string) {
  const setting = getRecord("settings", "app_password_hash");
  const hash = String(setting?.payload.value || "");
  if (!hash) return { ok: true, enabled: false };
  return { ok: crypto.createHash("sha256").update(password).digest("hex") === hash, enabled: true };
}
