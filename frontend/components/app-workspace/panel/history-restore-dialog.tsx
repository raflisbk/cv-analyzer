"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { Pill } from "@/components/app-ui/pill";
import { useAppWorkspaceFocusTrap } from "@/hooks/use-app-workspace-focus-trap";
import pane from "../sidebar/pane.module.css";

export function HistoryRestoreDialog({
  versionId,
  restoring,
  onCancel,
  onRestore,
}: {
  versionId: string;
  restoring: boolean;
  onCancel: () => void;
  onRestore: () => void;
}) {
  const { t } = useT();
  const dialogRef = useAppWorkspaceFocusTrap(onCancel);
  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-label={t("appWorkspacePanel.history.restoreLabel")}
    >
      <Card tone="blush" className={pane.ink}>
        <strong>{t("appWorkspacePanel.history.restoreLabel")}</strong>
        <p className={pane.muted}>
          {t("appWorkspacePanel.history.restoreBody", { id: versionId })}
        </p>
        <div className={pane.actions}>
          <Pill
            variant="ink"
            size="sm"
            disabled={restoring}
            onClick={onRestore}
          >
            {restoring
              ? t("appWorkspacePanel.history.restoring")
              : t("appWorkspacePanel.history.restoreAction")}
          </Pill>
          <Pill size="sm" disabled={restoring} onClick={onCancel}>
            {t("appWorkspacePanel.history.cancel")}
          </Pill>
        </div>
      </Card>
    </div>
  );
}
