import { useT } from "@/components/i18n/i18n-provider";
import type { VersionData } from "@/lib/app-api/history.types";
import type { useAppWorkspaceHistory } from "@/hooks/use-app-workspace-history";
import { HistoryTimeline } from "./history-timeline";
import { HistoryDiff } from "./history-diff";
import { HistoryRestoreDialog } from "./history-restore-dialog";
import pane from "../sidebar/pane.module.css";

type History = ReturnType<typeof useAppWorkspaceHistory>;

export function HistoryContent({
  versions,
  history,
}: {
  versions: VersionData[];
  history: History;
}) {
  const { t } = useT();
  return (
    <>
      <p className={pane.muted}>{t("appWorkspacePanel.history.hint")}</p>
      {history.restoreId && (
        <HistoryRestoreDialog
          versionId={history.restoreId}
          restoring={history.restoring}
          onCancel={() => history.setRestoreId(null)}
          onRestore={() => void history.restore()}
        />
      )}
      {history.loadError && (
        <p className={pane.alert} role="alert">
          {history.loadError}
        </p>
      )}
      <HistoryTimeline
        versions={versions}
        onCompare={(id) => void history.compare(id)}
        onRestore={history.setRestoreId}
      />
      <HistoryDiff diff={history.diff} />
    </>
  );
}
