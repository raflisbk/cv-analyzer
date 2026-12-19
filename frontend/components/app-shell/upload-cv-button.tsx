"use client";

import type { ReactNode } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import CvsIcon from "@/components/app-cvs/cvs-icon";
import { useAppShellUploadButton } from "@/hooks/use-app-shell-upload-button";
import styles from "./upload-cv-button.module.css";

export default function UploadCvButton({
  label,
  onUploaded,
  variant = "pill",
  className,
  icon,
  parentJobId,
}: {
  label?: string;
  onUploaded?: (jobId: string) => void;
  variant?: "pill" | "bare";
  className?: string;
  icon?: ReactNode;
  parentJobId?: string;
}) {
  const { t } = useT();
  const { input, upload, onChange } = useAppShellUploadButton(
    onUploaded,
    parentJobId,
  );
  const buttonClass =
    variant === "bare"
      ? className
      : [styles.button, className].filter(Boolean).join(" ");
  return (
    <>
      <input
        ref={input}
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        hidden
        aria-label={t("app.upload.choose")}
        onChange={onChange}
      />
      <button
        className={buttonClass}
        type="button"
        disabled={upload.isPending}
        onClick={() => input.current?.click()}
      >
        {icon ?? (variant === "bare" ? null : <CvsIcon name="up" />)}
        {upload.isPending
          ? t("app.upload.uploading")
          : (label ?? t("app.upload.label"))}
      </button>
    </>
  );
}
