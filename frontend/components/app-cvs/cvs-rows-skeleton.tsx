"use client";

import { useT } from "@/components/i18n/i18n-provider";
import rows from "./cv-row.module.css";
import styles from "./cvs-rows-skeleton.module.css";

const PLACEHOLDERS = [0, 1, 2, 3, 4, 5];

export default function CvsRowsSkeleton() {
  const { t } = useT();
  return (
    <div
      className={rows.rows}
      role="status"
      aria-label={t("app.cvs.loading")}
    >
      <div className={rows.head} aria-hidden="true">
        <span />
        <span>{t("app.cvs.colName")}</span>
        <span>{t("app.cvs.colScore")}</span>
        <span>{t("app.cvs.colModified")}</span>
      </div>
      <ul className={rows.list} aria-hidden="true">
        {PLACEHOLDERS.map((key) => (
          <li className={rows.row} key={key}>
            <span className={styles.thumb} />
            <span className={styles.text}>
              <span className={styles.bar} style={{ width: "58%" }} />
              <span className={styles.bar} style={{ width: "36%" }} />
            </span>
            <span className={styles.bar} style={{ width: "60%" }} />
            <span className={`${styles.bar} ${styles.when}`} />
          </li>
        ))}
      </ul>
    </div>
  );
}
