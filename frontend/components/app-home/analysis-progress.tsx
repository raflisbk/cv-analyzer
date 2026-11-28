"use client";

import { useAppShellAnalysisProgress } from "@/hooks/use-app-shell-analysis-progress";
import ProgressCard from "@/components/app-chat/progress-card";
import styles from "./home-thread.module.css";

export default function AnalysisProgress({
  jobId,
  onComplete,
}: {
  jobId: string;
  onComplete?: () => void;
}) {
  const progress = useAppShellAnalysisProgress(jobId, onComplete);
  return (
    <section className={styles.progress} aria-live="polite">
      <ProgressCard {...progress} jobId={jobId} />
    </section>
  );
}
