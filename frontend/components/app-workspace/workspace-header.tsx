"use client";

import HelpButton from "@/components/pathy/help-button";
import { ViewSwitch } from "./view-switch";
import { WorkspaceBack } from "./workspace-back";
import { WorkspaceTitle } from "./workspace-title";
import { WorkspaceLockup } from "./bar/workspace-lockup";
import { WorkspaceExportButton } from "./bar/workspace-export-button";
import { WorkspaceHistoryButton } from "./bar/workspace-history-button";
import { WorkspaceAccount } from "./bar/workspace-account";
import type { WorkspaceLock } from "./workspace-lock";
import bar from "./bar/workspace-bar.module.css";

export type WorkspaceView = "editor" | "pdf" | "report";

export function WorkspaceHeader({
  name,
  role,
  version,
  saveState,
  view,
  setView,
  onExport,
  ready = true,
  lockedViews = [],
}: Partial<WorkspaceLock> & {
  name: string;
  role: string;
  version?: string;
  saveState: string;
  view: WorkspaceView;
  setView: (view: WorkspaceView) => void;
  onExport: () => void;
}) {
  return (
    <header className={bar.bar}>
      <div className={bar.side}>
        <WorkspaceBack />
        <WorkspaceLockup />
        <span className={bar.sep} aria-hidden="true" />
        <WorkspaceTitle
          name={name}
          role={role}
          version={version}
          saveState={ready ? saveState : undefined}
        />
      </div>
      <ViewSwitch view={view} setView={setView} locked={lockedViews} />
      <div className={`${bar.side} ${bar.end}`}>
        <HelpButton helpKey="views" />
        <WorkspaceHistoryButton />
        <WorkspaceExportButton onExport={onExport} disabled={!ready} />
        <WorkspaceAccount />
      </div>
    </header>
  );
}
