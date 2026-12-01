import type { ReportSectionProps } from "./report-section-props";
import { HistoryChartCard } from "./history-chart-card";
import { HistoryVersionsCard } from "./history-versions-card";

export function ReportHistory({ data }: ReportSectionProps) {
  return (
    <>
      <HistoryChartCard
        versions={data.versions}
        projectedScore={data.projectedScore}
      />
      <HistoryVersionsCard data={data} />
    </>
  );
}
