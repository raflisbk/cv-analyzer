import type { ReportSectionId } from "@/lib/app-report/sections";
import type { ReportSectionProps } from "./report-section-props";
import { ReportOverview } from "./report-overview";
import { ReportScores } from "./report-scores";
import { ReportSections } from "./report-sections";
import { ReportBullets } from "./report-bullets";
import { ReportLanguage } from "./report-language";
import { ReportKeywords } from "./report-keywords";
import { ReportAts } from "./report-ats";
import { ReportHistory } from "./report-history";

const SECTIONS = {
  overview: ReportOverview,
  scores: ReportScores,
  sections: ReportSections,
  bullets: ReportBullets,
  language: ReportLanguage,
  keywords: ReportKeywords,
  ats: ReportAts,
  history: ReportHistory,
} satisfies Record<ReportSectionId, (props: ReportSectionProps) => unknown>;

export function ReportSectionBody({
  id,
  ...props
}: ReportSectionProps & { id: ReportSectionId }) {
  const Section = SECTIONS[id];
  return <Section {...props} />;
}
