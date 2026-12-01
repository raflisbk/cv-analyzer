import type { ReportSectionProps } from "./report-section-props";
import { AtsScoreCard } from "./ats-score-card";
import { AtsChecksCard } from "./ats-checks-card";

export function ReportAts({ data, jobId, onExport }: ReportSectionProps) {
  return (
    <>
      <AtsScoreCard ats={data.ats} jobId={jobId} />
      <AtsChecksCard checks={data.ats.checks} onExport={onExport} />
    </>
  );
}
