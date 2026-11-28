"use client";

import { useEffect, useState } from "react";
import { useJobStream, type StreamScores } from "@/hooks/use-job-stream";
import { useJobResults } from "@/hooks/use-job-results";
import { useT } from "@/components/i18n/i18n-provider";
import { usePathy } from "@/components/pathy/pathy-context";
import { stageMessageKey } from "@/lib/upload/stage";

export function useAppShellAnalysisProgress(
  jobId: string | null,
  onComplete?: () => void,
) {
  const [complete, setComplete] = useState(false);
  const { progress, scores, error } = useJobStream(jobId, {
    onComplete: () => {
      setComplete(true);
      onComplete?.();
    },
  });
  const result = useJobResults(complete ? jobId : null);
  const pathy = usePathy();
  const { t } = useT();
  const finalScores: StreamScores | null =
    scores ?? (complete ? (result.data?.scores ?? null) : null);
  const hasScores = Boolean(finalScores);
  useEffect(() => {
    pathy.react("running", t("pathy.ui.readingBubble"));
  }, [jobId, pathy, t]);
  useEffect(() => {
    if (hasScores) {
      pathy.react("trophy", t("pathy.ui.scoreReadyBubble"));
    }
  }, [hasScores, pathy, t]);
  return {
    active: progress?.step ?? 0,
    percent: progress?.percentage ?? 0,
    message: progress
      ? t(`upload.stages.${stageMessageKey(progress.stage)}`, {
          done: progress.done ?? 0,
          total: progress.total ?? 0,
        })
      : undefined,
    failed: Boolean(error || progress?.stage === "failed" || result.isError),
    complete: complete && Boolean(finalScores),
    scores: finalScores,
  };
}
