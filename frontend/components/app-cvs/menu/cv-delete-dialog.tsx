"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { useCvDelete } from "@/hooks/use-cv-delete";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import CvDialogShell from "./cv-dialog-shell";
import styles from "./cv-dialog.module.css";

export default function CvDeleteDialog({
  cv,
  onClose,
}: {
  cv: CvSummary;
  onClose: () => void;
}) {
  const { t } = useT();
  const { remove } = useCvDelete(cv);
  return (
    <CvDialogShell
      role="alertdialog"
      titleId="cv-delete-title"
      describedBy="cv-delete-body"
      onClose={onClose}
    >
      <h3 id="cv-delete-title" className={styles.title}>
        {t("app.cvs.deleteTitle")}
      </h3>
      <p id="cv-delete-body" className={styles.body}>
        {t("app.cvs.deleteBody", { file: cv.fileName })}
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.ghost} onClick={onClose}>
          {t("app.cvs.deleteCancel")}
        </button>
        <button
          type="button"
          className={`${styles.solid} ${styles.destructive}`}
          onClick={() => {
            onClose();
            void remove();
          }}
        >
          {t("app.cvs.deleteConfirm")}
        </button>
      </div>
    </CvDialogShell>
  );
}
