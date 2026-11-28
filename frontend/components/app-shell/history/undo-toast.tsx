"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { UNDO_MS } from "./use-delete-undo";
import styles from "./history-feedback.module.css";

export default function UndoToast({
  pendingId,
  onUndo,
}: {
  pendingId: string | null;
  onUndo: () => void;
}) {
  const { t } = useT();
  return (
    <div role="status" aria-live="polite">
      {pendingId ? (
        <div className={styles.toast} key={pendingId}>
          <div className={styles.toastRow}>
            <span>{t("app.history.deleted")}</span>
            <button type="button" className={styles.undo} onClick={onUndo}>
              {t("app.history.undo")}
            </button>
          </div>
          <div
            className={styles.track}
            aria-hidden="true"
            style={{ "--undo-ms": `${UNDO_MS}ms` } as React.CSSProperties}
          >
            <i />
          </div>
        </div>
      ) : null}
    </div>
  );
}
