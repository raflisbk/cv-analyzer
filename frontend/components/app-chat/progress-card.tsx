"use client";

import { useId } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import type { StreamScores } from "@/hooks/use-job-stream";
import AssistantAvatar from "./assistant-avatar";
import ProgressSteps, { PROGRESS_STEPS } from "./progress-steps";
import ResultBody from "./result-body";
import styles from "./progress-card.module.css";

export { PROGRESS_STEPS };

interface ProgressCardProps {
  active: number;
  message?: string;
  failed: boolean;
  percent?: number;
  scores?: StreamScores | null;
  complete?: boolean;
  jobId?: string | null;
}

export default function ProgressCard({
  active,
  message,
  failed,
  percent = 0,
  scores = null,
  complete = false,
  jobId = null,
}: ProgressCardProps) {
  const { t } = useT();
  const statusId = useId();
  const sentence = scores
    ? t("app.chat.scoreOutOf", { score: scores.overall })
    : "";
  const status = scores
    ? sentence
    : failed
      ? t("app.progress.failed")
      : (message ?? t("app.progress.reading"));
  const fill = complete ? 100 : Math.min(100, Math.max(0, percent));
  return (
    <div
      className={styles.card}
      data-mode={scores ? "result" : "progress"}
      data-failed={failed}
      data-complete={complete}
    >
      <div
        className={styles.track}
        data-failed={failed}
        role="progressbar"
        aria-labelledby={statusId}
        aria-valuemin={0}
        aria-valuemax={PROGRESS_STEPS.length}
        aria-valuenow={Math.min(complete ? 5 : active, PROGRESS_STEPS.length)}
      >
        <i style={{ width: `${fill}%` }} />
      </div>
      <div className={styles.head}>
        <AssistantAvatar />
        <p id={statusId} role={failed && !scores ? "alert" : undefined}>
          {status}
        </p>
      </div>
      <div className={styles.stepsFold} aria-hidden={Boolean(scores)}>
        <div className={styles.inner}>
          <ProgressSteps active={active} failed={failed} />
        </div>
      </div>
      <p className={styles.announce} role="status">
        {sentence}
      </p>
      {scores && (
        <ResultBody
          jobId={jobId}
          scores={scores}
          complete={complete}
          failed={failed}
          subStep={message}
        />
      )}
    </div>
  );
}
