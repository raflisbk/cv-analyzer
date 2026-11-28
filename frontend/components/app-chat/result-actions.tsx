"use client";

import Link from "next/link";
import { useT } from "@/components/i18n/i18n-provider";
import styles from "./result-card.module.css";

export default function ResultActions({
  jobId,
  complete,
}: {
  jobId: string | null;
  complete: boolean;
}) {
  const { t } = useT();
  return (
    <div className={styles.actions}>
      {complete && jobId ? (
        <Link
          className={styles.report}
          data-ready="true"
          href={`/app/cvs/${jobId}?view=report`}
        >
          {t("app.progress.reportLabel")}
        </Link>
      ) : (
        <button className={styles.report} type="button" disabled>
          <span className={styles.spinner} aria-hidden="true" />
          {t("app.progress.preparing")}
        </button>
      )}
      {jobId && (
        <Link
          className={styles.secondary}
          href={`/app/cvs/${jobId}?view=editor&tab=chat`}
        >
          {t("app.progress.continueChat")}
        </Link>
      )}
    </div>
  );
}
