"use client";

import { useT } from "@/components/i18n/i18n-provider";
import type { CvsSummary } from "@/lib/app-cvs/summary";
import styles from "./cvs.module.css";

export default function CvsHeader({ summary }: { summary: CvsSummary | null }) {
  const { t } = useT();
  const noteKey = summary?.count === 1 ? "app.cvs.noteOne" : "app.cvs.noteMany";
  return (
    <header className={styles.top}>
      <h1 className={styles.title}>
        {t("app.list.cvsTitle")}
        <span className={styles.dot}>.</span>
      </h1>
      {summary && (
        <span className={styles.note}>
          {t(noteKey, { count: summary.count, average: summary.average })}
        </span>
      )}
    </header>
  );
}
