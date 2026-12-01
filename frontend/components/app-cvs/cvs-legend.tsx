"use client";

import { useT } from "@/components/i18n/i18n-provider";
import styles from "./cvs.module.css";

const ITEMS = [
  ["high", "app.cvs.legendHigh"],
  ["mid", "app.cvs.legendMid"],
  ["low", "app.cvs.legendLow"],
  ["fail", "app.cvs.legendFail"],
] as const;

export default function CvsLegend() {
  const { t } = useT();
  return (
    <div
      className={styles.legend}
      role="group"
      aria-label={t("app.cvs.legendLabel")}
    >
      {ITEMS.map(([band, key]) => (
        <span key={band}>
          <i className={styles[band]} />
          {t(key)}
        </span>
      ))}
    </div>
  );
}
