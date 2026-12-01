"use client";

import type { CvSummary } from "@/lib/app-api/cvs.types";
import { useT } from "@/components/i18n/i18n-provider";
import CvRow from "./cv-row";
import styles from "./cv-row.module.css";

export default function CvRows({ cvs }: { cvs: CvSummary[] }) {
  const { t } = useT();
  return (
    <div className={styles.rows}>
      <div className={styles.head} aria-hidden="true">
        <span />
        <span>{t("app.cvs.colName")}</span>
        <span>{t("app.cvs.colScore")}</span>
        <span>{t("app.cvs.colModified")}</span>
        <span />
      </div>
      <ul className={styles.list}>
        {cvs.map((cv) => (
          <CvRow key={cv.jobId} cv={cv} />
        ))}
      </ul>
    </div>
  );
}
