"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { useAppReportDetail } from "@/hooks/use-app-report-detail";
import { useAppShellAnalysisProgress } from "@/hooks/use-app-shell-analysis-progress";
import type { StreamScores } from "@/hooks/use-job-stream";
import type { ChatAnalysis } from "@/lib/chat-analysis";
import ProgressCard from "./progress-card";

function LiveCard({
  analysis,
  onComplete,
}: {
  analysis: ChatAnalysis;
  onComplete?: () => void;
}) {
  const { t } = useT();
  const progress = useAppShellAnalysisProgress(analysis.jobId, onComplete);
  const message = analysis.jobId
    ? progress.message
    : t("app.progress.uploading");
  return (
    <ProgressCard {...progress} message={message} jobId={analysis.jobId} />
  );
}

function RestoredCard({ jobId }: { jobId: string }) {
  const { t } = useT();
  const { data } = useAppReportDetail(jobId);
  const scores = data && toScores(data);
  return (
    <ProgressCard
      active={scores ? 5 : 0}
      percent={scores ? 100 : 0}
      message={t("app.chat.artifactLoading")}
      failed={false}
      complete={Boolean(scores)}
      scores={scores}
      jobId={jobId}
    />
  );
}

function toScores(
  data: NonNullable<ReturnType<typeof useAppReportDetail>["data"]>,
): StreamScores {
  const byKey = Object.fromEntries(
    data.dimensions.map(({ key, score }) => [key, score]),
  );
  return { overall: data.score, ...byKey } as unknown as StreamScores;
}

export default function AnalysisItem({
  analysis,
  onComplete,
}: {
  analysis: ChatAnalysis;
  onComplete?: () => void;
}) {
  if (analysis.restored && analysis.jobId) {
    return <RestoredCard jobId={analysis.jobId} />;
  }
  return <LiveCard analysis={analysis} onComplete={onComplete} />;
}
