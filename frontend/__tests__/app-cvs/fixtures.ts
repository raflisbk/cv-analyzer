import type { CvSummary } from "@/lib/app-api/cvs.types";

export function makeCv(overrides: Partial<CvSummary> = {}): CvSummary {
  return {
    jobId: "one",
    fileName: "one.pdf",
    targetRole: "Designer",
    score: 70,
    status: "complete",
    updatedAt: new Date().toISOString(),
    pages: 1,
    wordCount: 100,
    ...overrides,
  };
}
