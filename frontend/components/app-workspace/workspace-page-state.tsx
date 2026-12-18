import { useT } from "@/components/i18n/i18n-provider";
import AnalysisProgress from "@/components/app-home/analysis-progress";
import LoadingSkeleton from "@/components/app-shell/loading-skeleton";
import type { useAppWorkspaceData } from "@/hooks/use-app-workspace-data";
import type { useAppWorkspaceEdits } from "@/hooks/use-app-workspace-edits";
import type { useAppWorkspaceNavigation } from "@/hooks/use-app-workspace-navigation";
import type { useDraftSave } from "@/hooks/use-draft-save";
import { WorkspaceBody } from "./workspace-body";
import { WorkspaceFailed } from "./workspace-failed";
import state from "./workspace-state.module.css";

interface Props {
  jobId: string;
  data: ReturnType<typeof useAppWorkspaceData>;
  edits: ReturnType<typeof useAppWorkspaceEdits>;
  draft: ReturnType<typeof useDraftSave>;
  navigation: ReturnType<typeof useAppWorkspaceNavigation>;
  onExport: () => void;
  onComplete: () => void;
}

export function WorkspacePageState({
  jobId,
  data,
  edits,
  draft,
  navigation,
  onExport,
  onComplete,
}: Props) {
  const { t } = useT();
  const hydration = data.hydration.data;
  const status = hydration?.status;
  return (
    <>
      {data.hydration.isLoading && (
        <LoadingSkeleton label={t("appWorkspace.state.loading")} />
      )}
      {status === "preparing" && (
        <div className={state.center}>
          <AnalysisProgress jobId={jobId} onComplete={onComplete} />
        </div>
      )}
      {status === "failed" && (
        <div className={state.center}>
          <WorkspaceFailed error={hydration?.error} />
        </div>
      )}
      {status === "ready" && (
        <WorkspaceBody
          jobId={jobId}
          view={navigation.view}
          tab={navigation.tab}
          navigate={navigation.navigate}
          data={data}
          edits={edits}
          draft={draft}
          onExport={onExport}
        />
      )}
    </>
  );
}
