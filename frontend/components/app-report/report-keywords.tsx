import type { ReportSectionProps } from "./report-section-props";
import { KeywordsPresentCard } from "./keywords-present-card";
import { KeywordsMissingCard } from "./keywords-missing-card";

export function ReportKeywords({ data, fixHref }: ReportSectionProps) {
  return (
    <>
      <KeywordsPresentCard data={data} />
      <KeywordsMissingCard missing={data.keywords.missing} fixHref={fixHref} />
    </>
  );
}
