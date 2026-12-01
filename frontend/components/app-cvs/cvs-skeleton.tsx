"use client";

import type { CvsView } from "@/lib/app-cvs/view-storage";
import { useT } from "@/components/i18n/i18n-provider";
import CvsRowsSkeleton from "./cvs-rows-skeleton";
import styles from "./cvs-skeleton.module.css";
import page from "./cvs.module.css";

const PLACEHOLDERS = [0, 1, 2, 3, 4, 5];

export default function CvsSkeleton({ view }: { view: CvsView }) {
  const { t } = useT();
  if (view === "list") {
    return <CvsRowsSkeleton />;
  }
  return (
    <div className={page.grid} role="status" aria-label={t("app.cvs.loading")}>
      {PLACEHOLDERS.map((key) => (
        <div className={styles.card} key={key} aria-hidden="true">
          <span className={styles.paper} />
          <span className={styles.bar} style={{ width: "78%" }} />
          <span className={styles.bar} style={{ width: "52%" }} />
        </div>
      ))}
    </div>
  );
}
