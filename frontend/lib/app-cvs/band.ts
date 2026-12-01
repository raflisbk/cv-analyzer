import type { CvSummary } from "@/lib/app-api/cvs.types";

export type PaperBand = "high" | "mid" | "low" | "fail" | "run";

export const HIGH_SCORE = 75;
export const MID_SCORE = 65;

export function paperBand(cv: CvSummary): PaperBand {
  if (cv.status === "failed") {
    return "fail";
  }
  if (cv.status !== "complete") {
    return "run";
  }
  if (cv.score !== null && cv.score >= HIGH_SCORE) {
    return "high";
  }
  if (cv.score !== null && cv.score >= MID_SCORE) {
    return "mid";
  }
  return "low";
}

const STAGE_PERCENT: Record<string, number> = {
  pending: 10,
  uploading: 20,
  extracting: 35,
  parsing: 50,
  analyzing: 65,
  generating: 80,
  comparing: 90,
};

export function progressPercent(status: string): number {
  return STAGE_PERCENT[status] ?? 10;
}
