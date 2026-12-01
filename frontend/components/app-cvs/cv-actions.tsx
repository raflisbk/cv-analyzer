"use client";

import Link from "next/link";
import { useT } from "@/components/i18n/i18n-provider";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import { paperBand } from "@/lib/app-cvs/band";
import styles from "./cv-actions.module.css";

export default function CvActions({ cv }: { cv: CvSummary }) {
  const { t } = useT();
  const band = paperBand(cv);
  const detail = `/app/cvs/${cv.jobId}`;
  if (band === "fail" || band === "run") {
    return (
      <Link className={styles.primary} href={detail}>
        {t(band === "fail" ? "app.cvs.tryAgain" : "app.cvs.viewProgress")}
      </Link>
    );
  }
  return (
    <>
      <Link className={styles.primary} href={`${detail}?view=report`}>
        {t("app.cvs.report")}
      </Link>
      <Link className={styles.secondary} href={`${detail}?view=editor`}>
        {t("app.cvs.edit")}
      </Link>
    </>
  );
}
