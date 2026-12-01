"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { reportSectionIds } from "@/lib/app-report/sections";
import { reportSectionTitle } from "@/lib/app-report/titles";
import type { ReportSectionProps } from "./report-section-props";
import { ReportTitle } from "./report-title";
import { ReportPager } from "./report-pager";
import { ReportSectionBody } from "./report-section-body";
import styles from "./report-layout.module.css";

export function ReportStage({
  index,
  goIndex,
  ...props
}: Omit<ReportSectionProps, "go"> & {
  index: number;
  goIndex: (index: number) => void;
}) {
  const { t } = useT();
  const id = reportSectionIds[index];
  return (
    <section className={styles.main} aria-labelledby="report-section-title">
      <div className={styles.top}>
        <ReportTitle
          id="report-section-title"
          title={reportSectionTitle(t, props.data, id)}
        />
        <ReportPager index={index} go={goIndex} />
      </div>
      <div className={styles.bento} id={`report-${id}`}>
        <ReportSectionBody
          id={id}
          {...props}
          go={(next) => goIndex(reportSectionIds.indexOf(next))}
        />
      </div>
    </section>
  );
}
