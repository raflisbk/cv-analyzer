"use client";

import { FileText, X } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import { formatFileSize } from "@/lib/upload/file-check";
import styles from "./composer-chip.module.css";

export default function ComposerFileChip({
  file,
  onRemove,
}: {
  file: File;
  onRemove: () => void;
}) {
  const { t } = useT();
  return (
    <div className={styles.chip}>
      <span className={styles.chipIcon} aria-hidden="true">
        <FileText size={18} />
      </span>
      <span className={styles.chipText}>
        <b>{file.name}</b>
        <small>{formatFileSize(file.size)}</small>
      </span>
      <button
        type="button"
        className={styles.chipRemove}
        aria-label={t("app.chat.removeFile")}
        onClick={onRemove}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
