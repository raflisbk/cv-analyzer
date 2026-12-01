import type { ReportDetail } from "@/lib/app-api/report-detail.types";

export const reportSectionIds = [
  "overview",
  "scores",
  "sections",
  "bullets",
  "language",
  "keywords",
  "ats",
  "history",
] as const;

export type ReportSectionId = (typeof reportSectionIds)[number];

export function reportSectionIndex(value: string | null | undefined): number {
  const id = (value ?? "").replace(/^#?(report-)?/, "");
  return reportSectionIds.indexOf(id as ReportSectionId);
}

export function weakestDimension(data: ReportDetail) {
  return data.dimensions.reduce((low, item) =>
    item.score < low.score ? item : low,
  );
}

export function weakestSection(data: ReportDetail) {
  return data.sections.length
    ? data.sections.reduce((low, item) => (item.score < low.score ? item : low))
    : null;
}

export function bulletCounts(bullets: ReportDetail["bullets"]) {
  return {
    strong: bullets.filter((item) => item.strength === "strong").length,
    fair: bullets.filter((item) => item.strength === "fair").length,
    weak: bullets.filter((item) => item.strength === "weak").length,
  };
}

export function grammarTotal(grammar: ReportDetail["grammar"]) {
  return grammar.spelling + grammar.grammar + grammar.style;
}

export interface ReportRailFigure {
  id: ReportSectionId;
  count: number;
  attention: boolean;
}

export function reportRailFigures(data: ReportDetail): ReportRailFigure[] {
  const lowest = weakestDimension(data).score;
  const filled = data.sections.filter((item) => item.score > 0).length;
  const weak = bulletCounts(data.bullets).weak;
  const missing = data.keywords.missing.length;
  return [
    { id: "overview", count: data.score, attention: false },
    { id: "scores", count: lowest, attention: lowest < 60 },
    { id: "sections", count: filled, attention: filled < data.sections.length },
    { id: "bullets", count: weak, attention: weak > 0 },
    { id: "language", count: grammarTotal(data.grammar), attention: false },
    { id: "keywords", count: missing, attention: missing > 0 },
    { id: "ats", count: data.ats.score, attention: data.ats.score < 70 },
    { id: "history", count: data.projectedScore, attention: false },
  ];
}
