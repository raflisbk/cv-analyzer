"use client";

import { FileText } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import type { ChatAnalysis } from "@/lib/chat-analysis";
import { formatFileSize } from "@/lib/upload/file-check";
import styles from "./upload-message.module.css";

export default function UploadMessage({
  analysis,
}: {
  analysis: ChatAnalysis;
}) {
  const { t } = useT();
  const pending = !analysis.promptSent;
  return (
    <div className={styles.upload}>
      <div className={styles.file} aria-label={t("app.chat.fileMessage")}>
        <span className={styles.icon} aria-hidden="true">
          <FileText size={18} />
        </span>
        <span className={styles.text}>
          <b>{analysis.fileName}</b>
          {analysis.fileSize !== null && (
            <small>{formatFileSize(analysis.fileSize)}</small>
          )}
        </span>
      </div>
      {analysis.prompt && (
        <div
          className={styles.prompt}
          data-pending={pending}
          title={pending ? t("app.chat.pendingPrompt") : undefined}
        >
          {analysis.prompt}
        </div>
      )}
    </div>
  );
}
