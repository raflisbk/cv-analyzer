"use client";

import { useRef, type ChangeEvent } from "react";
import { Plus } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import styles from "./composer.module.css";

export const CV_ACCEPT =
  ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export default function UploadPill({
  onFile,
  replacing,
  disabled,
}: {
  onFile: (file: File) => void;
  replacing: boolean;
  disabled: boolean;
}) {
  const { t } = useT();
  const input = useRef<HTMLInputElement>(null);
  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFile(file);
    }
    event.target.value = "";
  };
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={CV_ACCEPT}
        hidden
        aria-label={t("app.upload.choose")}
        onChange={onChange}
      />
      <button
        className={styles.pill}
        type="button"
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        {!replacing && <Plus size={15} aria-hidden="true" />}
        {replacing ? t("app.chat.replaceFile") : t("app.chat.upload")}
      </button>
    </>
  );
}
