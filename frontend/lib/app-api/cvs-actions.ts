import { apiFetch } from "@/lib/api";
import { USE_APP_MOCKS } from "./mode";
import { cvMockStore, cvFixtures } from "./fixtures/cvs";
import type { CvSummary, CvDeleted } from "./cvs.types";

const removedMocks = new Map<string, CvSummary>();

function mockCv(jobId: string): CvSummary {
  const found = cvMockStore.find((cv) => cv.jobId === jobId);
  if (!found) {
    throw new Error("CV not found");
  }
  return found;
}

function cvPath(jobId: string): string {
  return `/cvs/${encodeURIComponent(jobId)}`;
}

export async function renameCv(
  jobId: string,
  fileName: string,
): Promise<CvSummary> {
  if (USE_APP_MOCKS) {
    const renamed = { ...mockCv(jobId), fileName };
    cvMockStore.splice(cvMockStore.indexOf(mockCv(jobId)), 1, renamed);
    return renamed;
  }
  return apiFetch<CvSummary>(cvPath(jobId), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileName }),
  });
}

export async function deleteCv(jobId: string): Promise<CvDeleted> {
  if (USE_APP_MOCKS) {
    const cv = mockCv(jobId);
    removedMocks.set(jobId, cv);
    cvMockStore.splice(cvMockStore.indexOf(cv), 1);
    return { jobId, deletedAt: new Date().toISOString() };
  }
  return apiFetch<CvDeleted>(cvPath(jobId), { method: "DELETE" });
}

export async function restoreCv(jobId: string): Promise<CvSummary> {
  if (USE_APP_MOCKS) {
    const cv = removedMocks.get(jobId) ?? cvFixtures[0];
    removedMocks.delete(jobId);
    cvMockStore.unshift(cv);
    return cv;
  }
  return apiFetch<CvSummary>(`${cvPath(jobId)}/restore`, { method: "POST" });
}
