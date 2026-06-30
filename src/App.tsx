import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  BadgeCheck,
  Bike,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Database,
  FileText,
  HeartPulse,
  MonitorSmartphone,
  Moon,
  NotebookPen,
  PiggyBank,
  Plus,
  Search,
  Shield,
  Sparkles,
  Sun,
  Target,
  Trash2,
  UserRound,
  UsersRound
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { z } from "zod";
import { modules, statusOptions } from "./lib/modules";
import { buildWeeklyReport, offlineRecommendations } from "./lib/offlineAi";
import { api } from "./lib/storage";
import type { AppSummary, DataRecord, ModuleConfig, TableName } from "./types";

const iconMap = {
  UserRound,
  ClipboardList,
  HeartPulse,
  BadgeCheck,
  Activity,
  Bike,
  BookOpen,
  MonitorSmartphone,
  PiggyBank,
  UsersRound,
  Target,
  CalendarDays,
  FileText,
  NotebookPen
};

const recordSchema = z.object({
  title: z.string().min(2, "Başlık en az 2 karakter olmalı."),
  status: z.string().min(1),
  score: z.coerce.number().min(0).max(100),
  date: z.string().min(1, "Tarih gerekli.")
});

const childName = "Ahmet Yusuf";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function moduleIcon(module: ModuleConfig) {
  const Icon = iconMap[module.icon as keyof typeof iconMap] || FileText;
  return <Icon size={18} />;
}

export default function App() {
  const [active, setActive] = useState<ModuleConfig>(modules[0]);
  const [records, setRecords] = useState<DataRecord[]>([]);
  const [allRecords, setAllRecords] = useState<Record<string, DataRecord[]>>({});
  const [summary, setSummary] = useState<AppSummary | null>(null);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<DataRecord | null>(null);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const [message, setMessage] = useState("");
  const [timer, setTimer] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [onlineAiApproved, setOnlineAiApproved] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    refresh();
  }, [active.table, query]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (timerRunning) setTimer((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  async function refresh() {
    const [rows, appSummary] = await Promise.all([api.list(active.table, query), api.summary()]);
    const sets = await Promise.all(modules.map(async (module) => [module.table, await api.list(module.table, "")] as const));
    setRecords(rows);
    setSummary(appSummary);
    setAllRecords(Object.fromEntries(sets));
  }

  async function saveRecord(formData: FormData) {
    const base = {
      title: String(formData.get("title") || ""),
      status: String(formData.get("status") || "aktif"),
      score: Number(formData.get("score") || 0),
      date: String(formData.get("date") || today())
    };
    const parsed = recordSchema.safeParse(base);
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message || "Formu kontrol edin.");
      return;
    }
    const payload: Record<string, unknown> = {};
    for (const field of active.fields) {
      payload[field.key] = formData.get(field.key);
    }
    const tags = String(formData.get("tags") || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    if (editing) {
      await api.update(active.table, editing.id, { ...parsed.data, tags, payload });
      setMessage("Kayıt güncellendi.");
    } else {
      await api.create(active.table, { ...parsed.data, tags, payload });
      setMessage("Yeni kayıt eklendi.");
    }
    setEditing(null);
    await refresh();
  }

  async function removeRecord(record: DataRecord) {
    await api.delete(active.table, record.id);
    setMessage("Kayıt silindi.");
    await refresh();
  }

  async function quickAdd(table: TableName, title: string, score = 70) {
    await api.create(table, { title, status: "aktif", score, date: today(), tags: ["hızlı"], payload: { kaynak: "hızlı ekleme" } });
    setMessage(`${title} eklendi.`);
    await refresh();
  }

  const dashboardScores = useMemo(() => {
    const byTable = new Map((summary?.modules || []).map((item) => [item.table, item]));
    return [
      ["Genel", summary?.overallScore || 0, "#2563eb"],
      ["Eğitim", avgOf(byTable, ["homework", "school_subjects", "grades", "exams"]), "#0f766e"],
      ["Sağlık", avgOf(byTable, ["health_logs", "sports_logs"]), "#16a34a"],
      ["Duygu", avgOf(byTable, ["emotional_logs"]), "#db2777"],
      ["Karakter", avgOf(byTable, ["character_logs"]), "#7c3aed"],
      ["Okuma", avgOf(byTable, ["reading_logs"]), "#0891b2"],
      ["Sosyal", avgOf(byTable, ["family_activities", "parent_notes"]), "#ea580c"]
    ];
  }, [summary]);

  const recommendations = offlineRecommendations(active, records, summary);
  const weeklyReport = buildWeeklyReport(modules.map((module) => ({ label: module.shortLabel, records: allRecords[module.table] || [] })));

  return (
    <div className="min-h-screen bg-[hsl(var(--bg))] text-[hsl(var(--ink))]">
      <aside className="fixed left-0 top-0 z-20 flex h-screen w-72 flex-col border-r border-[hsl(var(--line))] bg-[hsl(var(--panel))] px-4 py-5">
        <div className="mb-5 flex items-center gap-3 px-2">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-brand text-white shadow-glow">
            <Sparkles size={22} />
          </div>
          <div>
            <div className="text-lg font-bold">Ahmet Yusuf AI</div>
            <div className="text-xs text-[hsl(var(--muted))]">Yerel gelişim işletim sistemi</div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
          {modules.map((module) => (
            <button
              key={module.table}
              onClick={() => {
                setActive(module);
                setEditing(null);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                active.table === module.table ? "bg-brand text-white shadow-glow" : "text-[hsl(var(--muted))] hover:bg-[hsl(var(--soft))] hover:text-[hsl(var(--ink))]"
              }`}
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: active.table === module.table ? "rgba(255,255,255,.16)" : `${module.color}1f`, color: active.table === module.table ? "#fff" : module.color }}>
                {moduleIcon(module)}
              </span>
              <span className="font-medium">{module.shortLabel}</span>
            </button>
          ))}
        </nav>
        <div className="mt-4 rounded-2xl border border-[hsl(var(--line))] bg-[hsl(var(--soft))] p-3 text-xs text-[hsl(var(--muted))]">
          <div className="mb-2 flex items-center gap-2 font-semibold text-[hsl(var(--ink))]"><Shield size={14} /> Gizlilik</div>
          Veriler yerel bilgisayarda kalır. Online AI yalnızca manuel onay ve API anahtarıyla düşünülmüştür.
        </div>
      </aside>

      <main className="ml-72 min-h-screen">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[hsl(var(--line))] bg-[hsl(var(--bg)/.88)] px-7 py-4 backdrop-blur-xl">
          <div>
            <h1 className="text-2xl font-bold tracking-normal">{active.label}</h1>
            <p className="text-sm text-[hsl(var(--muted))]">{active.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn ghost" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />} Tema</button>
            <button className="btn ghost" onClick={() => api.exportPdf().then(() => setMessage("PDF dışa aktarma başlatıldı."))}><FileText size={17} /> PDF</button>
            <button className="btn" onClick={() => setEditing(emptyRecord())}><Plus size={17} /> Kayıt Ekle</button>
          </div>
        </header>

        <div className="grid gap-5 p-7">
          <Dashboard
            active={active}
            scores={dashboardScores}
            summary={summary}
            allRecords={allRecords}
            quickAdd={quickAdd}
            timer={timer}
            setTimer={setTimer}
            timerRunning={timerRunning}
            setTimerRunning={setTimerRunning}
          />

          <section className="grid grid-cols-[1.35fr_.85fr] gap-5">
            <div className="panel">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold">{active.label} Kayıtları</h2>
                  <p className="text-sm text-[hsl(var(--muted))]">Ekle, düzenle, sil, ara ve puan değişimini takip et.</p>
                </div>
                <label className="relative w-72">
                  <Search className="absolute left-3 top-2.5 text-[hsl(var(--muted))]" size={17} />
                  <input className="input pl-9" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kayıt ara..." />
                </label>
              </div>
              <RecordsTable records={records} active={active} onEdit={setEditing} onDelete={removeRecord} />
            </div>

            <div className="grid gap-5">
              <div className="panel">
                <h2 className="mb-2 flex items-center gap-2 text-lg font-bold"><Sparkles size={18} /> Offline AI Önerileri</h2>
                <div className="space-y-2">
                  {recommendations.map((item) => (
                    <div key={item} className="rounded-xl border border-[hsl(var(--line))] bg-[hsl(var(--soft))] p-3 text-sm">{item}</div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-100">
                  Online AI modu kapalıdır. Veri gönderimi yalnız manuel onayla yapılmalıdır.
                  <button className="ml-2 underline" onClick={() => setOnlineAiApproved(!onlineAiApproved)}>{onlineAiApproved ? "Onayı kaldır" : "Onay simülasyonu"}</button>
                </div>
              </div>

              <div className="panel">
                <h2 className="mb-2 text-lg font-bold">Haftalık Rapor Taslağı</h2>
                <pre className="whitespace-pre-wrap rounded-xl bg-[hsl(var(--soft))] p-3 text-sm leading-6">{weeklyReport}</pre>
                <div className="mt-3 flex gap-2">
                  <button className="btn ghost" onClick={() => quickAdd("reports", "Haftalık gelişim raporu", summary?.overallScore || 60)}>Rapor olarak kaydet</button>
                  <button className="btn ghost" onClick={() => api.exportBackup(false).then((result) => setMessage(`Yedek alındı: ${result.path}`))}>Yedek al</button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <AnimatePresence>
        {editing && (
          <RecordModal active={active} record={editing.id ? editing : null} onClose={() => setEditing(null)} onSave={saveRecord} />
        )}
      </AnimatePresence>

      {message && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[hsl(var(--ink))] px-5 py-3 text-sm text-[hsl(var(--bg))] shadow-glow" onAnimationEnd={() => setTimeout(() => setMessage(""), 2200)}>
          {message}
        </div>
      )}
    </div>
  );
}

function avgOf(byTable: Map<TableName, { avgScore: number; count: number }>, tables: TableName[]) {
  const values = tables.map((table) => byTable.get(table)).filter((item): item is { avgScore: number; count: number } => Boolean(item && item.count > 0));
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, item) => sum + item.avgScore, 0) / values.length);
}

function emptyRecord(): DataRecord {
  return { id: "", title: "", status: "aktif", score: 70, date: today(), tags: [], payload: {}, createdAt: "", updatedAt: "" };
}

function Dashboard({
  active,
  scores,
  summary,
  allRecords,
  quickAdd,
  timer,
  setTimer,
  timerRunning,
  setTimerRunning
}: {
  active: ModuleConfig;
  scores: (string | number)[][];
  summary: AppSummary | null;
  allRecords: Record<string, DataRecord[]>;
  quickAdd: (table: TableName, title: string, score?: number) => Promise<void>;
  timer: number;
  setTimer: (value: number) => void;
  timerRunning: boolean;
  setTimerRunning: (value: boolean) => void;
}) {
  const upcoming = [...(allRecords.homework || []), ...(allRecords.calendar_events || [])].slice(0, 5);
  const chartData = scores.map(([name, value, color]) => ({ name, value, color }));
  const daily = [
    { name: "Pzt", value: 54 },
    { name: "Sal", value: 66 },
    { name: "Çar", value: 58 },
    { name: "Per", value: 74 },
    { name: "Cum", value: 68 },
    { name: "Cmt", value: 81 },
    { name: "Paz", value: 72 }
  ];
  const minutes = Math.floor(timer / 60).toString().padStart(2, "0");
  const seconds = (timer % 60).toString().padStart(2, "0");

  return (
    <section className="grid gap-5">
      <div className="grid grid-cols-7 gap-4">
        {chartData.map((item) => (
          <motion.div key={item.name} className="score-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-xs text-[hsl(var(--muted))]">{item.name}</div>
            <div className="mt-1 text-2xl font-bold">{item.value}</div>
            <div className="mt-3 h-2 rounded-full bg-[hsl(var(--soft))]">
              <div className="h-2 rounded-full" style={{ width: `${item.value}%`, background: String(item.color) }} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-[1.15fr_.85fr_.75fr] gap-5">
        <div className="panel">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Gelişim Akışı</h2>
            <span className="pill">{summary?.totalCount || 0} yerel kayıt</span>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily}>
                <defs>
                  <linearGradient id="scoreGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--line))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted))" />
                <YAxis stroke="hsl(var(--muted))" />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#2563eb" fill="url(#scoreGradient)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="panel">
          <h2 className="mb-3 text-lg font-bold">Modül Dağılımı</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} dataKey="value" innerRadius={48} outerRadius={82} paddingAngle={4}>
                  {chartData.map((entry) => <Cell key={entry.name} fill={String(entry.color)} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="panel">
          <h2 className="mb-3 text-lg font-bold">Pomodoro</h2>
          <div className="rounded-3xl bg-[hsl(var(--soft))] p-5 text-center">
            <div className="text-4xl font-bold tabular-nums">{minutes}:{seconds}</div>
            <div className="mt-2 text-xs text-[hsl(var(--muted))]">Odak: {active.shortLabel}</div>
          </div>
          <div className="mt-3 flex gap-2">
            <button className="btn flex-1" onClick={() => setTimerRunning(!timerRunning)}>{timerRunning ? "Duraklat" : "Başlat"}</button>
            <button className="btn ghost" onClick={() => { setTimer(25 * 60); setTimerRunning(false); }}>Sıfırla</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_1fr] gap-5">
        <div className="panel">
          <h2 className="mb-3 text-lg font-bold">Yaklaşan Görevler</h2>
          <div className="space-y-2">
            {upcoming.length ? upcoming.map((item) => <div key={item.id} className="row-item"><span>{item.title}</span><span>{item.date}</span></div>) : <div className="empty">Henüz takvim veya ödev kaydı yok.</div>}
          </div>
        </div>
        <div className="panel">
          <h2 className="mb-3 text-lg font-bold">Hızlı Ekle</h2>
          <div className="grid grid-cols-2 gap-2">
            <button className="quick" onClick={() => quickAdd("homework", "Bugünkü çalışma planı", 70)}>Ödev planı</button>
            <button className="quick" onClick={() => quickAdd("emotional_logs", "Günlük duygu kaydı", 65)}>Duygu kaydı</button>
            <button className="quick" onClick={() => quickAdd("reading_logs", "20 dakika kitap", 80)}>Okuma</button>
            <button className="quick" onClick={() => quickAdd("sports_logs", "30 dakika hareket", 75)}>Spor</button>
          </div>
        </div>
      </div>
    </section>
  );
}

function RecordsTable({
  records,
  active,
  onEdit,
  onDelete
}: {
  records: DataRecord[];
  active: ModuleConfig;
  onEdit: (record: DataRecord) => void;
  onDelete: (record: DataRecord) => void;
}) {
  const chartRows = records.slice(0, 10).reverse().map((row) => ({ name: row.title.slice(0, 12), score: row.score }));
  return (
    <div className="grid gap-4">
      <div className="h-44 rounded-2xl border border-[hsl(var(--line))] bg-[hsl(var(--soft))] p-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartRows}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--line))" />
            <XAxis dataKey="name" stroke="hsl(var(--muted))" />
            <YAxis stroke="hsl(var(--muted))" />
            <Tooltip />
            <Bar dataKey="score" radius={[8, 8, 0, 0]} fill={active.color} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[hsl(var(--line))]">
        <table className="w-full text-sm">
          <thead className="bg-[hsl(var(--soft))] text-left text-xs uppercase tracking-wide text-[hsl(var(--muted))]">
            <tr>
              <th className="px-4 py-3">Başlık</th>
              <th className="px-4 py-3">Tarih</th>
              <th className="px-4 py-3">Durum</th>
              <th className="px-4 py-3">Puan</th>
              <th className="px-4 py-3">Notlar</th>
              <th className="px-4 py-3 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id} className="border-t border-[hsl(var(--line))]">
                <td className="px-4 py-3 font-semibold">{record.title}</td>
                <td className="px-4 py-3">{record.date}</td>
                <td className="px-4 py-3"><span className="pill">{record.status}</span></td>
                <td className="px-4 py-3">{record.score}</td>
                <td className="max-w-md px-4 py-3 text-[hsl(var(--muted))]">{Object.entries(record.payload).slice(0, 2).map(([k, v]) => `${k}: ${v}`).join(" | ")}</td>
                <td className="px-4 py-3 text-right">
                  <button className="link" onClick={() => onEdit(record)}>Düzenle</button>
                  <button className="ml-3 text-red-600" onClick={() => onDelete(record)}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {!records.length && (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-[hsl(var(--muted))]">Bu modülde henüz kayıt yok. İlk kaydı ekleyerek takibi başlatın.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RecordModal({ active, record, onClose, onSave }: { active: ModuleConfig; record: DataRecord | null; onClose: () => void; onSave: (data: FormData) => Promise<void> }) {
  return (
    <motion.div className="fixed inset-0 z-40 grid place-items-center bg-black/35 p-6 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.form
        className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[hsl(var(--line))] bg-[hsl(var(--panel))] p-6 shadow-glow"
        initial={{ scale: 0.96, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 20 }}
        onSubmit={async (event) => {
          event.preventDefault();
          await onSave(new FormData(event.currentTarget));
        }}
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold">{record ? "Kaydı Düzenle" : "Yeni Kayıt"} - {active.label}</h2>
            <p className="text-sm text-[hsl(var(--muted))]">Tüm bilgiler yerel SQLite veritabanına kaydedilir.</p>
          </div>
          <button type="button" className="btn ghost" onClick={onClose}>Kapat</button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Başlık"><input name="title" className="input" defaultValue={record?.title || ""} placeholder={`${active.shortLabel} kaydı`} /></Field>
          <Field label="Tarih"><input name="date" type="date" className="input" defaultValue={record?.date || today()} /></Field>
          <Field label="Durum">
            <select name="status" className="input" defaultValue={record?.status || "aktif"}>{statusOptions.map((item) => <option key={item}>{item}</option>)}</select>
          </Field>
          <Field label="Puan 0-100"><input name="score" type="number" min="0" max="100" className="input" defaultValue={record?.score ?? 70} /></Field>
          <Field label="Etiketler"><input name="tags" className="input" defaultValue={record?.tags.join(", ") || ""} placeholder="okul, takip, önemli" /></Field>
          {active.fields.map((field) => (
            <Field key={field.key} label={field.label}>
              {field.type === "textarea" ? (
                <textarea name={field.key} className="input min-h-24" defaultValue={String(record?.payload[field.key] || "")} />
              ) : field.type === "select" ? (
                <select name={field.key} className="input" defaultValue={String(record?.payload[field.key] || "")}>
                  <option value="">Seçiniz</option>
                  {field.options?.map((option) => <option key={option}>{option}</option>)}
                </select>
              ) : (
                <input name={field.key} type={field.type} className="input" defaultValue={String(record?.payload[field.key] || "")} />
              )}
            </Field>
          ))}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn ghost" onClick={onClose}>Vazgeç</button>
          <button type="submit" className="btn">Kaydet</button>
        </div>
      </motion.form>
    </motion.div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold">
      {label}
      {children}
    </label>
  );
}
