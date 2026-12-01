"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { useCvRename } from "@/hooks/use-cv-rename";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import CvDialogShell from "./cv-dialog-shell";
import styles from "./cv-dialog.module.css";

export default function CvRenameDialog({
  cv,
  onClose,
}: {
  cv: CvSummary;
  onClose: () => void;
}) {
  const { t } = useT();
  const [value, setValue] = useState(cv.fileName);
  const { error, setError, submit } = useCvRename(cv, onClose);
  return (
    <CvDialogShell
      as="form"
      role="dialog"
      titleId="cv-rename-title"
      onClose={onClose}
      onSubmit={() => submit(value)}
    >
      <h3 id="cv-rename-title" className={styles.title}>
        {t("app.cvs.renameTitle")}
      </h3>
      <input
        className={styles.input}
        value={value}
        aria-label={t("app.cvs.renameLabel")}
        aria-invalid={error ? "true" : "false"}
        autoComplete="off"
        autoFocus
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          setValue(event.target.value);
          setError("");
        }}
      />
      <div className={styles.error} role="alert">
        {error}
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.ghost} onClick={onClose}>
          {t("app.cvs.renameCancel")}
        </button>
        <button type="submit" className={styles.solid}>
          {t("app.cvs.renameSave")}
        </button>
      </div>
    </CvDialogShell>
  );
}
