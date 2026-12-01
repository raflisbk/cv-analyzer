import { downloadJobPdf } from "@/lib/workspace";
import { getJobPdf } from "@/lib/app-api/workspace";
import { mockExportPdf } from "@/lib/app-api/fixtures/export";
import { USE_APP_MOCKS } from "@/lib/app-api/mode";
import { saveExportPdf } from "@/lib/app-export/download";

export type CvDownloadKind = "original" | "optimised" | "report";

function stem(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]+/g, "_");
}

function jobPath(jobId: string, tail: string): string {
  return `/jobs/${encodeURIComponent(jobId)}/${tail}`;
}

export async function downloadCv(
  kind: CvDownloadKind,
  jobId: string,
  fileName: string,
): Promise<void> {
  const name = stem(fileName) || "CV";
  if (USE_APP_MOCKS) {
    saveExportPdf(mockExportPdf(), `${name}-${kind}.pdf`);
    return;
  }
  if (kind === "original") {
    saveExportPdf(await getJobPdf(jobId), fileName);
    return;
  }
  if (kind === "optimised") {
    await downloadJobPdf(
      jobPath(jobId, "export/optimized"),
      "POST",
      `${name}-optimised.pdf`,
    );
    return;
  }
  await downloadJobPdf(
    jobPath(jobId, "export/pdf"),
    "GET",
    `${name}-report.pdf`,
  );
}
