import type { AppSummary, DataRecord, ModuleConfig } from "../types";

export function offlineRecommendations(module: ModuleConfig, records: DataRecord[], summary: AppSummary | null) {
  const suggestions = [...module.suggestions];
  const avg = records.length ? Math.round(records.reduce((sum, item) => sum + Number(item.score || 0), 0) / records.length) : 0;
  const riskCount = records.filter((item) => item.status === "risk" || Number(item.score) < 40).length;
  const last = records[0];

  if (!records.length) {
    suggestions.unshift(`${module.shortLabel} için ilk kayıt eklenirse haftalık örüntü analizi başlayacak.`);
  }
  if (avg > 0 && avg < 50) {
    suggestions.unshift(`${module.shortLabel} puanı düşük görünüyor. Bu hafta yalnızca bir küçük hedef seçin.`);
  }
  if (riskCount > 0) {
    suggestions.unshift(`${riskCount} riskli kayıt var. Veli notu ekleyip takip tarihi belirleyin.`);
  }
  if (last?.date) {
    suggestions.push(`Son kayıt tarihi ${last.date}. Düzenli kayıtlar rapor kalitesini artırır.`);
  }
  if (summary && summary.overallScore < 55 && summary.totalCount > 3) {
    suggestions.push("Genel gelişim puanı orta seviyenin altında. Uyku, ders ve duygu kayıtlarını birlikte inceleyin.");
  }

  return suggestions.slice(0, 5);
}

export function buildWeeklyReport(recordsByModule: { label: string; records: DataRecord[] }[]) {
  const lines: string[] = [];
  for (const item of recordsByModule) {
    const count = item.records.length;
    if (!count) continue;
    const avg = Math.round(item.records.reduce((sum, record) => sum + Number(record.score || 0), 0) / count);
    const risk = item.records.filter((record) => record.status === "risk" || record.score < 40).length;
    lines.push(`${item.label}: ${count} kayıt, ortalama ${avg}, riskli kayıt ${risk}.`);
  }
  if (!lines.length) return "Bu hafta için henüz yeterli kayıt yok. Önce günlük duygu, ödev ve okuma kayıtları eklenebilir.";
  return lines.join("\n");
}
