import type { ReportSectionProps } from "./report-section-props";
import { OverviewScoreCard } from "./overview-score-card";
import { OverviewFixesCard } from "./overview-fixes-card";
import { OverviewProjectionCard } from "./overview-projection-card";
import { OverviewPathyCard } from "./overview-pathy-card";

export function ReportOverview(props: ReportSectionProps) {
  return (
    <>
      <OverviewScoreCard data={props.data} />
      <OverviewFixesCard
        data={props.data}
        jobId={props.jobId}
        fixHref={props.fixHref}
      />
      <OverviewProjectionCard data={props.data} fixHref={props.fixHref} />
      <OverviewPathyCard go={props.go} editorHref={props.editorHref} />
    </>
  );
}
