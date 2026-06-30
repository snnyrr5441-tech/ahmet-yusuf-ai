import type { ModuleConfig } from "../types";

const commonStatus = ["aktif", "tamamlandı", "takip", "risk", "ertelendi"];

export const modules: ModuleConfig[] = [
  {
    table: "child_profiles",
    label: "Çocuk Profili",
    shortLabel: "Profil",
    icon: "UserRound",
    color: "#2563eb",
    description: "Kimlik, sağlık, güçlü yönler, hedefler ve aile notları.",
    fields: [
      { key: "birthDate", label: "Doğum tarihi", type: "date" },
      { key: "className", label: "Sınıf", type: "text" },
      { key: "school", label: "Okul", type: "text" },
      { key: "height", label: "Boy cm", type: "number" },
      { key: "weight", label: "Kilo kg", type: "number" },
      { key: "bloodType", label: "Kan grubu", type: "text" },
      { key: "allergies", label: "Alerjiler", type: "textarea" },
      { key: "strengths", label: "Güçlü yönler", type: "textarea" },
      { key: "areasToImprove", label: "Geliştirilecek alanlar", type: "textarea" },
      { key: "dreams", label: "Hayaller", type: "textarea" },
      { key: "emergencyContacts", label: "Acil kişiler", type: "textarea" }
    ],
    suggestions: ["Boy-kilo takibini ayda bir güncelleyin.", "Güçlü yönleri somut örneklerle görünür kılın."]
  },
  {
    table: "homework",
    label: "Ödev ve Çalışma",
    shortLabel: "Ödev",
    icon: "ClipboardList",
    color: "#0f766e",
    description: "Ödev, son tarih, öncelik, çalışma planı, pomodoro ve veli notları.",
    fields: [
      { key: "subject", label: "Ders", type: "select", options: ["Türkçe", "Matematik", "Fen", "Sosyal", "İngilizce", "Din", "Bilişim"] },
      { key: "deadline", label: "Teslim tarihi", type: "date" },
      { key: "priority", label: "Öncelik", type: "select", options: ["düşük", "normal", "yüksek"] },
      { key: "duration", label: "Dakika", type: "number" },
      { key: "parentNote", label: "Veli notu", type: "textarea" }
    ],
    suggestions: ["Zor ödevi 25 dakikalık parçalara bölün.", "Tamamlanan ödevi kısa bir tekrar sorusuyla kapatın."]
  },
  {
    table: "emotional_logs",
    label: "Duygusal Gelişim",
    shortLabel: "Duygu",
    icon: "HeartPulse",
    color: "#db2777",
    description: "Ruh hali, stres, kaygı, motivasyon, öfke ve okul hissi.",
    fields: [
      { key: "mood", label: "Ruh hali", type: "select", options: ["mutlu", "sakin", "yorgun", "kaygılı", "üzgün", "öfkeli"] },
      { key: "stress", label: "Stres 0-100", type: "number" },
      { key: "confidence", label: "Özgüven 0-100", type: "number" },
      { key: "motivation", label: "Motivasyon 0-100", type: "number" },
      { key: "schoolFeeling", label: "Okul hissi", type: "textarea" },
      { key: "parentObservation", label: "Veli gözlemi", type: "textarea" }
    ],
    suggestions: ["Duyguyu küçümsemeden adlandırın.", "Öfke anında önce sakinleşme, sonra konuşma planı kullanın."]
  },
  {
    table: "character_logs",
    label: "Karakter Gelişimi",
    shortLabel: "Karakter",
    icon: "BadgeCheck",
    color: "#7c3aed",
    description: "Saygı, sorumluluk, dürüstlük, empati, sabır ve liderlik takibi.",
    fields: [
      { key: "respect", label: "Saygı 0-100", type: "number" },
      { key: "responsibility", label: "Sorumluluk 0-100", type: "number" },
      { key: "honesty", label: "Dürüstlük 0-100", type: "number" },
      { key: "empathy", label: "Empati 0-100", type: "number" },
      { key: "reflection", label: "Haftalık yansıma", type: "textarea" }
    ],
    suggestions: ["Karakter davranışını gördüğünüz anda somut şekilde adlandırın.", "Hata sonrası telafi davranışı planlayın."]
  },
  {
    table: "health_logs",
    label: "Sağlık",
    shortLabel: "Sağlık",
    icon: "Activity",
    color: "#16a34a",
    description: "Boy, kilo, BMI, uyku, su, beslenme, doktor ve genel sağlık notları.",
    fields: [
      { key: "height", label: "Boy cm", type: "number" },
      { key: "weight", label: "Kilo kg", type: "number" },
      { key: "sleep", label: "Uyku saati", type: "number" },
      { key: "water", label: "Su bardak", type: "number" },
      { key: "nutrition", label: "Beslenme notu", type: "textarea" },
      { key: "medicalNote", label: "Sağlık notu", type: "textarea" }
    ],
    suggestions: ["Uyku ve su takibi akademik dikkatle birlikte izlenmeli.", "Belirti süreklilik kazanırsa sağlık uzmanına danışın."]
  },
  {
    table: "sports_logs",
    label: "Spor",
    shortLabel: "Spor",
    icon: "Bike",
    color: "#ea580c",
    description: "Spor türü, süre, koordinasyon, dayanıklılık, esneklik ve haftalık hareket.",
    fields: [
      { key: "sport", label: "Spor", type: "select", options: ["Futbol", "Voleybol", "Yüzme", "Bisiklet", "Yürüyüş", "Doğa yürüyüşü"] },
      { key: "duration", label: "Süre dakika", type: "number" },
      { key: "endurance", label: "Dayanıklılık 0-100", type: "number" },
      { key: "coordination", label: "Koordinasyon 0-100", type: "number" },
      { key: "note", label: "Performans notu", type: "textarea" }
    ],
    suggestions: ["Haftada en az 4 gün hareket hedefleyin.", "Ağrı veya baş dönmesinde aktiviteyi durdurun."]
  },
  {
    table: "reading_logs",
    label: "Kitap ve Okuma",
    shortLabel: "Okuma",
    icon: "BookOpen",
    color: "#0891b2",
    description: "Kitap, yazar, sayfa, süre, yeni kelimeler, özet ve alıntı.",
    fields: [
      { key: "author", label: "Yazar", type: "text" },
      { key: "category", label: "Kategori", type: "select", options: ["Roman", "Bilim", "Macera", "Tarih", "Biyografi", "Klasik"] },
      { key: "pages", label: "Sayfa", type: "number" },
      { key: "readingTime", label: "Okuma dakikası", type: "number" },
      { key: "newWords", label: "Yeni kelimeler", type: "textarea" },
      { key: "summary", label: "Özet", type: "textarea" },
      { key: "quote", label: "Sevdiği cümle", type: "textarea" }
    ],
    suggestions: ["Günlük 20 dakika okumayı takip edin.", "Kitap sonrası sınav değil, sohbet yapın."]
  },
  {
    table: "technology_logs",
    label: "Teknoloji Kullanımı",
    shortLabel: "Teknoloji",
    icon: "MonitorSmartphone",
    color: "#475569",
    description: "Ekran, telefon, tablet, bilgisayar, oyun, eğitim teknolojisi ve AI kullanımı.",
    fields: [
      { key: "screenTime", label: "Toplam ekran dk", type: "number" },
      { key: "gamingTime", label: "Oyun dk", type: "number" },
      { key: "educationTime", label: "Eğitsel teknoloji dk", type: "number" },
      { key: "aiUsage", label: "AI kullanımı", type: "textarea" },
      { key: "safetyNote", label: "Güvenlik notu", type: "textarea" }
    ],
    suggestions: ["Ekran süresi görevlerden sonra ve içerik kontrolüyle olmalı.", "AI cevap kopyalama değil düşünme desteği olarak kullanılmalı."]
  },
  {
    table: "finance_logs",
    label: "Finansal Okuryazarlık",
    shortLabel: "Finans",
    icon: "PiggyBank",
    color: "#ca8a04",
    description: "Harçlık, birikim, harcama, hedef, ihtiyaç-istek ayrımı ve bütçe notları.",
    fields: [
      { key: "pocketMoney", label: "Harçlık", type: "number" },
      { key: "savings", label: "Birikim", type: "number" },
      { key: "spending", label: "Harcama", type: "number" },
      { key: "goal", label: "Birikim hedefi", type: "text" },
      { key: "needWant", label: "İhtiyaç/istek notu", type: "textarea" }
    ],
    suggestions: ["Harçlığı harca-biriktir-paylaş olarak üçe bölün.", "Almadan önce 24 saat bekleme kuralı kullanın."]
  },
  {
    table: "family_activities",
    label: "Aile Portalı",
    shortLabel: "Aile",
    icon: "UsersRound",
    color: "#2563eb",
    description: "Baba-çocuk aktiviteleri, aile toplantısı, ödüller, hafta sonu ve gezi planı.",
    fields: [
      { key: "activityType", label: "Etkinlik türü", type: "select", options: ["Baba-çocuk", "Aile toplantısı", "Müze", "Kamp", "Bisiklet", "Bilim", "Yürüyüş"] },
      { key: "duration", label: "Süre dakika", type: "number" },
      { key: "sharedGoal", label: "Ortak hedef", type: "text" },
      { key: "parentNote", label: "Veli notu", type: "textarea" }
    ],
    suggestions: ["Haftada bir telefonlardan uzak ortak zaman planlayın.", "Etkinlik sonunda üç soru ile sohbet edin."]
  },
  {
    table: "goals",
    label: "Hedefler",
    shortLabel: "Hedef",
    icon: "Target",
    color: "#dc2626",
    description: "Günlük, haftalık, aylık, yıllık ve uzun vadeli hedefler.",
    fields: [
      { key: "goalType", label: "Hedef türü", type: "select", options: ["günlük", "haftalık", "aylık", "yıllık", "uzun vadeli"] },
      { key: "progress", label: "İlerleme 0-100", type: "number" },
      { key: "reward", label: "Ödül", type: "text" },
      { key: "steps", label: "Adımlar", type: "textarea" }
    ],
    suggestions: ["Hedefi küçük adımlara bölün.", "Ödül ekran değil, deneyim veya aile zamanı olabilir."]
  },
  {
    table: "calendar_events",
    label: "Takvim",
    shortLabel: "Takvim",
    icon: "CalendarDays",
    color: "#4f46e5",
    description: "Sınav, ödev, spor, doktor, aile etkinliği, okuma hedefi ve hatırlatıcılar.",
    fields: [
      { key: "eventType", label: "Etkinlik türü", type: "select", options: ["Sınav", "Ödev", "Spor", "Doktor", "Aile", "Okuma", "Doğum günü"] },
      { key: "time", label: "Saat", type: "text" },
      { key: "reminder", label: "Hatırlatma", type: "text" },
      { key: "note", label: "Not", type: "textarea" }
    ],
    suggestions: ["Pazar akşamı haftalık takvim birlikte gözden geçirilmeli.", "Sınav ve teslim tarihleri en az 7 gün önceden görünür olmalı."]
  },
  {
    table: "reports",
    label: "Raporlar",
    shortLabel: "Rapor",
    icon: "FileText",
    color: "#0f766e",
    description: "Günlük, haftalık, aylık, dönemlik ve yıllık gelişim raporları.",
    fields: [
      { key: "period", label: "Dönem", type: "select", options: ["günlük", "haftalık", "aylık", "dönemlik", "yıllık"] },
      { key: "strengths", label: "Güçlü alanlar", type: "textarea" },
      { key: "weakAreas", label: "Geliştirilecek alanlar", type: "textarea" },
      { key: "recommendations", label: "Öneriler", type: "textarea" }
    ],
    suggestions: ["Raporu yargı için değil rota güncellemek için kullanın.", "Her raporda en az bir güçlü alan yazın."]
  },
  {
    table: "parent_notes",
    label: "Veli Notları",
    shortLabel: "Notlar",
    icon: "NotebookPen",
    color: "#64748b",
    description: "Aile gözlemleri, okul görüşmeleri, özel notlar ve takip maddeleri.",
    fields: [
      { key: "noteType", label: "Not türü", type: "select", options: ["gözlem", "okul", "sağlık", "duygu", "aile", "genel"] },
      { key: "detail", label: "Detay", type: "textarea" },
      { key: "nextStep", label: "Sonraki adım", type: "textarea" }
    ],
    suggestions: ["Notlar kısa ve tarihli olursa desen görmek kolaylaşır.", "Riskli gözlemleri okul rehberlik servisiyle paylaşın."]
  }
];

export const extraTables = [
  "school_subjects",
  "exams",
  "grades",
  "attendance",
  "teacher_notes",
  "habits",
  "rewards",
  "backups",
  "settings"
] as const;

export const statusOptions = commonStatus;
