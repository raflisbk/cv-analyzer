"use client";

import { useT } from "@/components/i18n/i18n-provider";
import FullReportView from "@/components/app-report/full-report-view";
import type { useAppWorkspaceData } from "@/hooks/use-app-workspace-data";
import type { useAppWorkspaceEdits } from "@/hooks/use-app-workspace-edits";
import type { useDraftSave } from "@/hooks/use-draft-save";
import { useAppWorkspaceEditorPanel } from "@/hooks/use-app-workspace-editor-panel";
import type { WorkspaceView } from "./workspace-header";
import type { WorkspaceTab } from "./workspace-panel";
import { WorkspaceEditorContainer } from "./workspace-editor-container";
import { WorkspacePanelContainer } from "./workspace-panel-container";
import { WorkspacePdf } from "./workspace-pdf";
import styles from "./workspace-styles";

interface Props {
  jobId: string;
  view: WorkspaceView;
  tab: WorkspaceTab;
  navigate: (key: "view" | "tab", value: string) => void;
  data: ReturnType<typeof useAppWorkspaceData>;
  edits: ReturnType<typeof useAppWorkspaceEdits>;
  draft: ReturnType<typeof useDraftSave>;
  onExport: () => void;
}

function PdfView({ jobId, data }: Pick<Props, "jobId" | "data">) {
  const { t } = useT();
  if (data.file.isLoading) {
    return <p role="status">{t("appWorkspace.state.loadingFile")}</p>;
  }
  if (data.file.error) {
    return <p role="alert">{t("appWorkspace.state.fileMissing")}</p>;
  }
  return <WorkspacePdf jobId={jobId} file={data.file.data ?? null} />;
}

export function WorkspaceBody(props: Props) {
  const { jobId, view, tab, navigate, data, edits, draft, onExport } = props;
  const { t } = useT();
  const panel = useAppWorkspaceEditorPanel();
  const fileName =
    data.hydration.data?.file.filename ?? t("appWorkspace.yourCv");
  return (
    <>
      {view === "report" && (
        <div className={styles.scroll}>
          <FullReportView jobId={jobId} />
        </div>
      )}
      <div
        className={styles.grid}
        data-view={view}
        data-panel={view !== "editor" || panel.open}
        hidden={view === "report"}
      >
        <div className={styles.main}>
          <div
            className={styles.document}
            data-tour="workspace-editor"
            hidden={view !== "editor"}
          >
            <WorkspaceEditorContainer
              jobId={jobId}
              data={data}
              edits={edits}
              draft={draft}
              panel={panel}
            />
          </div>
          {view === "pdf" && <PdfView jobId={jobId} data={data} />}
        </div>
        {view === "editor" && panel.open && (
          <button
            type="button"
            className={styles.sheetScrim}
            aria-label={t("appWorkspace.toolbar.panelClose")}
            onClick={panel.close}
          />
        )}
        <div
          className={styles.panelSlot}
          hidden={view === "editor" && !panel.open}
        >
          <WorkspacePanelContainer
            jobId={jobId}
            tab={tab}
            fileName={fileName}
            data={data}
            edits={edits}
            navigate={navigate}
            onExport={onExport}
          />
        </div>
      </div>
    </>
  );
}
