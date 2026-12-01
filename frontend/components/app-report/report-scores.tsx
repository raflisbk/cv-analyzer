import type { ReportSectionProps } from "./report-section-props";
import { ScoresRadarCard } from "./scores-radar-card";
import { ScoresDimensionsCard } from "./scores-dimensions-card";

export function ReportScores({ data, fixHref }: ReportSectionProps) {
  return (
    <>
      <ScoresRadarCard data={data} />
      <ScoresDimensionsCard dimensions={data.dimensions} fixHref={fixHref} />
    </>
  );
}
