import type { CvSummary } from "@/lib/app-api/cvs.types";

export interface CvsSummary {
  count: number;
  average: number;
}

export function summarize(cvs: CvSummary[]): CvsSummary | null {
  const scores = cvs.flatMap((cv) => (cv.score === null ? [] : [cv.score]));
  if (scores.length === 0) {
    return null;
  }
  const total = scores.reduce((sum, score) => sum + score, 0);
  return { count: scores.length, average: Math.round(total / scores.length) };
}
