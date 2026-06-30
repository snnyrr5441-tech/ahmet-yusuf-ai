export type TableName =
  | "child_profiles"
  | "school_subjects"
  | "homework"
  | "exams"
  | "grades"
  | "attendance"
  | "teacher_notes"
  | "emotional_logs"
  | "character_logs"
  | "health_logs"
  | "sports_logs"
  | "reading_logs"
  | "technology_logs"
  | "finance_logs"
  | "family_activities"
  | "goals"
  | "habits"
  | "reports"
  | "calendar_events"
  | "rewards"
  | "parent_notes"
  | "backups"
  | "settings";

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

export type ModuleConfig = {
  table: TableName;
  label: string;
  shortLabel: string;
  description: string;
  icon: string;
  color: string;
  fields: { key: string; label: string; type: "text" | "number" | "date" | "textarea" | "select"; options?: string[] }[];
  suggestions: string[];
};

export type AppSummary = {
  dbPath?: string;
  backupDir?: string;
  totalCount: number;
  overallScore: number;
  modules: { table: TableName; count: number; avgScore: number }[];
};

declare global {
  interface Window {
    ahmetAI?: {
      list: (table: TableName, query?: string) => Promise<DataRecord[]>;
      create: (table: TableName, payload: Partial<DataRecord>) => Promise<DataRecord>;
      update: (table: TableName, id: string, patch: Partial<DataRecord>) => Promise<DataRecord>;
      delete: (table: TableName, id: string) => Promise<{ ok: boolean }>;
      summary: () => Promise<AppSummary>;
      exportBackup: (encrypt?: boolean, password?: string) => Promise<{ path: string }>;
      importBackup: () => Promise<{ ok: boolean }>;
      setPassword: (password: string) => Promise<{ ok: boolean; enabled: boolean }>;
      verifyPassword: (password: string) => Promise<{ ok: boolean; enabled: boolean }>;
      exportPdf: () => Promise<{ ok: boolean; path?: string }>;
      openPath: (filePath: string) => Promise<void>;
    };
  }
}
