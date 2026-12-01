"use client";

import { useT } from "@/components/i18n/i18n-provider";
import UploadCvButton from "@/components/app-shell/upload-cv-button";
import CvsIcon from "./cvs-icon";
import toolbar from "./cvs-toolbar.module.css";
import styles from "./cvs.module.css";

export default function CvsEmpty() {
  const { t } = useT();
  return (
    <div className={styles.empty}>
      <h2>{t("app.cvs.emptyTitle")}</h2>
      <p>{t("app.cvs.emptyBody")}</p>
      <UploadCvButton
        variant="bare"
        className={toolbar.upload}
        icon={<CvsIcon name="up" />}
      />
    </div>
  );
}
