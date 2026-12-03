import type appWorkspacePanelSidebarEn from "./app-workspace-panel-sidebar-en";

type Shape<T> = { [K in keyof T]: T[K] extends string ? string : Shape<T[K]> };

const appWorkspacePanelSidebarId = {
  rail: {
    report: "Laporan",
    fixes: "Perbaikan",
    ats: "ATS",
    match: "Lowongan",
    grammar: "Bahasa",
    history: "Riwayat",
    chat: "Chat",
  },
  badge: "{count} belum selesai",
  report: {
    subtitle: "{file} · sudah dianalisis",
    strong: "CV kuat",
    solid: "Fondasi bagus",
    weak: "Perlu dibenahi",
    top: "Top {top}% CV",
    gained: "+{bonus} poin dari perbaikan yang diterapkan",
    full: "Laporan lengkap",
  },
  fixes: {
    subtitle:
      "{count} dari {total} belum ditinjau · urut dari yang paling berdampak",
    allDone: "Semua perbaikan sudah ditinjau.",
    points: "+{points} skor",
    show: "Lihat di CV",
    progress: "{done} dari {total} perbaikan diterapkan",
  },
  ats: {
    subtitle: "Seberapa mudah sistem pelamar membaca CV ini",
    ready: "Siap ATS",
    attention: "Perlu dicek",
    pass: "Lulus",
    warn: "Periksa",
    fail: "Kurang",
    rating: "{system} {rating}/5",
  },
  grammar: {
    readability: "Keterbacaan",
  },
} as const satisfies Shape<typeof appWorkspacePanelSidebarEn>;
export default appWorkspacePanelSidebarId;
