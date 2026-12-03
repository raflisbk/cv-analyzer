"use client";

import { useT } from "@/components/i18n/i18n-provider";
import type { VersionData } from "@/lib/app-api/history.types";
import LoadingSkeleton from "@/components/app-shell/loading-skeleton";
import { useAppWorkspaceHistory } from "@/hooks/use-app-workspace-history";
import { PaneFrame } from "../sidebar/pane-frame";
import { PaneError } from "../sidebar/pane-error";
import { HistoryContent } from "./history-content";

export function HistoryPane({
  jobId,
  versions,
  error,
  retry,
}: {
  jobId: string;
  versions?: VersionData[];
  error?: Error | null;
  retry?: () => void;
}) {
  const { t } = useT();
  const history = useAppWorkspaceHistory(jobId);
  return (
    <PaneFrame
      title={t("appWorkspace.tabs.history")}
      subtitle={
        versions && !error
          ? t("appWorkspacePanel.history.saved", { count: versions.length })
          : undefined
      }
      help="historyTab"
    >
      {error ? (
        <PaneError
          message={t("appWorkspacePanel.history.error")}
          retry={retry}
        />
      ) : !versions ? (
        <LoadingSkeleton label={t("appWorkspacePanel.history.loading")} />
      ) : (
        <HistoryContent versions={versions} history={history} />
      )}
    </PaneFrame>
  );
}
