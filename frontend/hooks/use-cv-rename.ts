"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useT } from "@/components/i18n/i18n-provider";
import { renameCv } from "@/lib/app-api/cvs-actions";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import { nameProblem } from "@/lib/app-cvs/rename-validation";

const KEY = ["app-cvs"];

function withName(list: CvSummary[] | undefined, id: string, name: string) {
  return list?.map((cv) => (cv.jobId === id ? { ...cv, fileName: name } : cv));
}

export function useCvRename(cv: CvSummary, onDone: () => void) {
  const { t } = useT();
  const client = useQueryClient();
  const [error, setError] = useState("");
  const submit = async (raw: string) => {
    const problem = nameProblem(raw);
    if (problem) {
      setError(
        t(
          problem === "empty" ? "app.cvs.renameEmpty" : "app.cvs.renameInvalid",
        ),
      );
      return;
    }
    const name = raw.trim();
    const previous = client.getQueryData<CvSummary[]>(KEY);
    client.setQueryData<CvSummary[]>(KEY, (list) =>
      withName(list, cv.jobId, name),
    );
    onDone();
    try {
      await renameCv(cv.jobId, name);
      toast.success(t("app.cvs.renamed"));
    } catch {
      client.setQueryData(KEY, previous);
      toast.error(t("app.cvs.renameFailed"));
    }
  };
  return { error, setError, submit };
}
