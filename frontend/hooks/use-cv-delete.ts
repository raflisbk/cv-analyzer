"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useT } from "@/components/i18n/i18n-provider";
import { CONVERSATIONS_KEY } from "@/components/app-shell/history/conversation-cache";
import { deleteCv, restoreCv } from "@/lib/app-api/cvs-actions";
import type { CvSummary } from "@/lib/app-api/cvs.types";

const KEY = ["app-cvs"];
export const CV_UNDO_MS = 8000;

export function useCvDelete(cv: CvSummary) {
  const { t } = useT();
  const client = useQueryClient();
  const refreshRelated = () => {
    client.invalidateQueries({ queryKey: ["app-reports"] });
    client.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
  };
  const undo = async (snapshot: CvSummary[] | undefined) => {
    client.setQueryData(KEY, snapshot);
    try {
      await restoreCv(cv.jobId);
    } catch {
      client.setQueryData<CvSummary[]>(KEY, (list) =>
        list?.filter((item) => item.jobId !== cv.jobId),
      );
      toast.error(t("app.cvs.restoreFailed"));
    }
    refreshRelated();
    client.invalidateQueries({ queryKey: KEY });
  };
  const remove = async () => {
    const snapshot = client.getQueryData<CvSummary[]>(KEY);
    client.setQueryData<CvSummary[]>(KEY, (list) =>
      list?.filter((item) => item.jobId !== cv.jobId),
    );
    try {
      await deleteCv(cv.jobId);
    } catch {
      client.setQueryData(KEY, snapshot);
      toast.error(t("app.cvs.deleteFailed"));
      return;
    }
    refreshRelated();
    toast(t("app.cvs.deleted"), {
      duration: CV_UNDO_MS,
      action: { label: t("app.cvs.undo"), onClick: () => undo(snapshot) },
    });
  };
  return { remove };
}
