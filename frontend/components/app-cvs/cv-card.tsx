"use client";

import Link from "next/link";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import { useT } from "@/components/i18n/i18n-provider";
import { paperBand } from "@/lib/app-cvs/band";
import CvActions from "./cv-actions";
import CvMenu from "./menu/cv-menu";
import CvPaper from "./cv-paper";
import { cvSubline } from "./cv-subline";
import styles from "./cv-card.module.css";

export function cvHref(cv: CvSummary): string {
  const band = paperBand(cv);
  const detail = `/app/cvs/${cv.jobId}`;
  return band === "fail" || band === "run" ? detail : `${detail}?view=report`;
}

export default function CvCard({ cv }: { cv: CvSummary }) {
  const { t, locale } = useT();
  return (
    <article className={styles.card} data-tour="cv-card">
      <CvPaper cv={cv} />
      <div className={styles.info}>
        <Link className={styles.name} href={cvHref(cv)} title={cv.fileName}>
          {cv.fileName}
        </Link>
        <span className={styles.sub}>
          {cvSubline(cv, locale, t("app.date.noRole"))}
        </span>
      </div>
      <div className={styles.foot}>
        <CvActions cv={cv} />
        <CvMenu cv={cv} />
      </div>
      <CvMenu cv={cv} corner />
    </article>
  );
}
