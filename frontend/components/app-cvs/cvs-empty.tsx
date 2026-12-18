"use client";

import Link from "next/link";
import { useT } from "@/components/i18n/i18n-provider";
import CvsEmptyDropzone from "./cvs-empty-dropzone";
import CvsEmptyPathy from "./cvs-empty-pathy";
import styles from "./cvs-empty.module.css";

export default function CvsEmpty() {
  const { t } = useT();
  return (
    <div className={styles.empty}>
      <div className={styles.copy}>
        <span className={styles.kicker}>{t("app.cvs.emptyKicker")}</span>
        <h2>{t("app.cvs.emptyTitle")}</h2>
        <p>{t("app.cvs.emptyBody")}</p>
        <CvsEmptyDropzone />
        <Link className={styles.sample} href="/#report">
          {t("app.cvs.emptySample")}
          <span aria-hidden="true"> →</span>
        </Link>
      </div>
      <CvsEmptyPathy />
    </div>
  );
}
