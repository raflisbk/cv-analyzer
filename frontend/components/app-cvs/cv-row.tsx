"use client";

import Link from "next/link";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import { useT } from "@/components/i18n/i18n-provider";
import { paperBand, progressPercent } from "@/lib/app-cvs/band";
import { relativeDate } from "@/lib/i18n/format-date";
import CvActions from "./cv-actions";
import { cvHref } from "./cv-card";
import CvPaper from "./cv-paper";
import CvMenu from "./menu/cv-menu";
import styles from "./cv-row.module.css";

function RowScore({ cv }: { cv: CvSummary }) {
  const { t } = useT();
  const band = paperBand(cv);
  if (band === "run") {
    return (
      <span className={styles.status}>
        {t("app.cvs.progress", { percent: progressPercent(cv.status) })}
      </span>
    );
  }
  if (band === "fail") {
    return <span className={styles.status}>{t("app.cvs.statusFailed")}</span>;
  }
  return (
    <>
      <b>{cv.score ?? "–"}</b>
      <span className={styles.meter} aria-hidden="true">
        <i style={{ width: `${cv.score ?? 0}%` }} />
      </span>
    </>
  );
}

export default function CvRow({ cv }: { cv: CvSummary }) {
  const { t, locale } = useT();
  const meta = t("app.cvs.rowMeta", {
    role: cv.targetRole ?? t("app.date.noRole"),
    pages: cv.pages,
    words: cv.wordCount,
  });
  return (
    <li className={styles.row} data-tour="cv-card">
      <CvPaper cv={cv} thumb />
      <div className={styles.main}>
        <Link className={styles.name} href={cvHref(cv)} title={cv.fileName}>
          {cv.fileName}
        </Link>
        <span className={styles.sub}>{meta}</span>
      </div>
      <div className={styles.score}>
        <RowScore cv={cv} />
      </div>
      <div className={styles.whenActs}>
        <span className={styles.when}>
          {relativeDate(locale, cv.updatedAt)}
        </span>
        <span className={styles.actions}>
          <CvActions cv={cv} />
        </span>
      </div>
      <CvMenu cv={cv} />
    </li>
  );
}
