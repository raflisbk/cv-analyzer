"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useT } from "@/components/i18n/i18n-provider";
import { downloadCv, type CvDownloadKind } from "@/lib/app-cvs/downloads";

export function useCvDownloads(jobId: string, fileName: string) {
  const { t } = useT();
  const [pending, setPending] = useState<CvDownloadKind | null>(null);
  const start = async (kind: CvDownloadKind) => {
    if (pending) {
      return false;
    }
    setPending(kind);
    try {
      await downloadCv(kind, jobId, fileName);
      return true;
    } catch {
      toast.error(t("app.cvs.downloadFailed"), {
        description: t("app.cvs.downloadRecovery"),
      });
      return false;
    } finally {
      setPending(null);
    }
  };
  return { pending, start };
}
