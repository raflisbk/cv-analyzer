import type { ReportSectionProps } from "./report-section-props";
import { BulletsSpreadCard } from "./bullets-spread-card";
import { BulletsListCard } from "./bullets-list-card";

export function ReportBullets({ data, fixHref }: ReportSectionProps) {
  return (
    <>
      <BulletsSpreadCard bullets={data.bullets} />
      <BulletsListCard bullets={data.bullets} fixHref={fixHref} />
    </>
  );
}
