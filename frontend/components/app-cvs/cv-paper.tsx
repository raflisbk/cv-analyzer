"use client";

import { useT } from "@/components/i18n/i18n-provider";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import { paperBand, progressPercent } from "@/lib/app-cvs/band";
import styles from "./cvs-paper.module.css";

const LINE_WIDTHS = [null, null, "84%", "46%", "70%", "60%", "78%"];

function PaperBadges({ cv }: { cv: CvSummary }) {
  const { t } = useT();
  const band = paperBand(cv);
  return (
    <>
      {band === "run" && (
        <span className={styles.pill}>
          <span className={styles.pulse} />
          {t("app.cvs.statusProcessing")}
        </span>
      )}
      {band === "fail" && (
        <span className={`${styles.pill} ${styles.pillFail}`}>
          {t("app.cvs.statusFailed")}
        </span>
      )}
      {band !== "fail" && band !== "run" && (
        <span
          className={styles.chip}
          aria-label={
            cv.score === null
              ? undefined
              : t("app.cvs.score", { score: cv.score })
          }
        >
          {cv.score ?? "–"}
        </span>
      )}
      {band === "run" && (
        <span className={styles.progress} aria-hidden="true">
          <i style={{ width: `${progressPercent(cv.status)}%` }} />
        </span>
      )}
    </>
  );
}

export default function CvPaper({
  cv,
  thumb = false,
}: {
  cv: CvSummary;
  thumb?: boolean;
}) {
  const band = paperBand(cv);
  return (
    <span
      className={`${styles.paper} ${styles[band]} ${thumb ? styles.thumb : ""}`}
      aria-hidden={thumb || undefined}
    >
      {!thumb && <PaperBadges cv={cv} />}
      <span className={styles.mini} data-mini aria-hidden="true">
        {LINE_WIDTHS.map((width, index) => (
          <i key={index} style={width ? { width } : undefined} />
        ))}
      </span>
    </span>
  );
}
