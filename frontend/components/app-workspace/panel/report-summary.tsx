import { useT } from "@/components/i18n/i18n-provider";
import { YellowBars } from "@/components/app-ui/yellow-bars";
import type { ScoreResult } from "@/lib/types";
import { InkSummary } from "../sidebar/ink-summary";

const dimensions = ["impact", "clarity", "relevance", "completeness"] as const;

function scoreBand(score: number) {
  if (score >= 80) {
    return "strong";
  }
  return score >= 60 ? "solid" : "weak";
}

export function ReportSummary({
  scores,
  bonus,
}: {
  scores: ScoreResult;
  bonus: number;
}) {
  const { t } = useT();
  const score = Math.min(100, scores.overall + bonus);
  const lines = [
    scores.benchmark
      ? t("appWorkspacePanel.sidebar.report.top", {
          top: Math.max(1, 100 - scores.benchmark.percentile),
        })
      : "",
    bonus ? t("appWorkspacePanel.sidebar.report.gained", { bonus }) : "",
  ].filter(Boolean);
  return (
    <InkSummary
      score={score}
      size={96}
      ringLabel={`${t("appWorkspacePanel.report.overall")} ${score} ${t("appWorkspacePanel.report.ofHundred")}`}
      tag={t(`appWorkspacePanel.sidebar.report.${scoreBand(score)}`)}
      lines={lines}
    >
      <YellowBars
        bars={dimensions.map((key) => ({
          label: t(`appWorkspacePanel.report.${key}`),
          value: scores[key],
        }))}
      />
    </InkSummary>
  );
}
