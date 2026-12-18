"use client";

import type { CSSProperties } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import type { StreamScores } from "@/hooks/use-job-stream";
import ResultActions from "./result-actions";
import ScoreDimensions from "./score-dimensions";
import ScoreRing from "./score-ring";
import scoreStyles from "./score.module.css";
import bodyStyles from "./result-body.module.css";
import styles from "./result-card.module.css";

const ringSize = { "--score-ring-size": "84px" } as CSSProperties;

const DIMENSIONS = ["impact", "clarity", "relevance", "completeness"] as const;

export default function ResultBody({
  jobId,
  scores,
  complete,
  failed,
  subStep,
}: {
  jobId: string | null;
  scores: StreamScores;
  complete: boolean;
  failed: boolean;
  subStep?: string;
}) {
  const { t } = useT();
  const sentence = t("app.chat.scoreOutOf", { score: scores.overall });
  return (
    <div className={styles.fold}>
      <div className={styles.inner}>
        <div
          className={`${scoreStyles.summary} ${bodyStyles.summary}`}
          style={ringSize}
        >
          <ScoreRing score={scores.overall} label={sentence} />
          <ScoreDimensions
            dimensions={DIMENSIONS.map((key) => ({ key, score: scores[key] }))}
          />
        </div>
        {!complete && !failed && subStep && (
          <p className={styles.subStep}>{subStep}</p>
        )}
        {failed && (
          <p className={styles.notice} role="alert">
            {t("app.progress.failed")}
          </p>
        )}
        <ResultActions jobId={jobId} complete={complete} />
      </div>
    </div>
  );
}
