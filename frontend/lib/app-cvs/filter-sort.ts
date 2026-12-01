import type { CvSummary } from "@/lib/app-api/cvs.types";

export type CvSort = "new" | "score" | "name";

export function matchesQuery(cv: CvSummary, query: string): boolean {
  const needle = query.trim().toLowerCase();
  return `${cv.fileName} ${cv.targetRole ?? ""}`.toLowerCase().includes(needle);
}

const COMPARERS: Record<CvSort, (a: CvSummary, b: CvSummary) => number> = {
  new: (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  score: (a, b) => (b.score ?? -1) - (a.score ?? -1),
  name: (a, b) => a.fileName.localeCompare(b.fileName),
};

export function filterAndSort(
  cvs: CvSummary[],
  query: string,
  sort: CvSort,
): CvSummary[] {
  return cvs.filter((cv) => matchesQuery(cv, query)).sort(COMPARERS[sort]);
}
