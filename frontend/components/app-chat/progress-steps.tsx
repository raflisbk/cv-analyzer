"use client";

import { useT } from "@/components/i18n/i18n-provider";
import styles from "./progress-card.module.css";

export const PROGRESS_STEPS = [
  "read",
  "analyze",
  "score",
  "grammar",
  "suggest",
] as const;

function stepState(index: number, active: number, failed: boolean) {
  if (index < active) {
    return "done";
  }
  return index === active && !failed ? "current" : "todo";
}

export default function ProgressSteps({
  active,
  failed,
}: {
  active: number;
  failed: boolean;
}) {
  const { t } = useT();
  return (
    <ol className={styles.steps}>
      {PROGRESS_STEPS.map((step, index) => (
        <li
          key={step}
          className={styles.step}
          data-state={stepState(index, active, failed)}
        >
          <span className={styles.mark} aria-hidden="true">
            <svg viewBox="0 0 12 12">
              <path d="M2.5 6.5l2.2 2.2 4.8-5" />
            </svg>
          </span>
          <span className={styles.label}>{t(`app.progress.${step}`)}</span>
        </li>
      ))}
    </ol>
  );
}
