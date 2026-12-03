"use client";

import type { ScoreResult } from "@/lib/types";
import type { WorkspaceFix } from "@/lib/app-workspace/fixes";
import type { AtsData } from "@/lib/app-api/ats.types";
import type { GrammarData } from "@/lib/app-api/grammar.types";
import type { VersionData } from "@/lib/app-api/history.types";
import { SidebarRail } from "./sidebar/sidebar-rail";
import { PanelContent } from "./panel-content";
import styles from "./sidebar/sidebar.module.css";

export type WorkspaceTab =
  | "report"
  | "fixes"
  | "ats"
  | "match"
  | "grammar"
  | "history"
  | "chat";
export interface WorkspacePanelProps {
  jobId: string;
  fileName: string;
  tab: WorkspaceTab;
  setTab: (tab: WorkspaceTab) => void;
  scores?: ScoreResult | null;
  reportError?: boolean;
  fixesError?: boolean;
  fixesLoading?: boolean;
  fixes: WorkspaceFix[];
  appliedCount: number;
  bonus: number;
  ats?: AtsData;
  atsError?: Error | null;
  grammar?: GrammarData;
  grammarError?: Error | null;
  versions?: VersionData[];
  historyError?: Error | null;
  resolvedGrammar: Set<string>;
  onApply: (
    fix: WorkspaceFix,
    text: string,
    anchor: HTMLElement,
    answers?: Record<string, string>,
  ) => boolean;
  onAddSkill: (skill: string) => boolean;
  onExport: () => void;
  onOpenReport: () => void;
  onGrammar: (id: string, action: "accept" | "ignore") => Promise<void>;
  onShow: (anchorId: string, section?: string) => void;
  retryReport?: () => void;
  retryFixes?: () => void;
  retryAts?: () => void;
  retryGrammar?: () => void;
  retryHistory?: () => void;
}

export function WorkspacePanel(props: WorkspacePanelProps) {
  const grammarCount = (props.grammar?.notes ?? []).filter(
    (note) => !props.resolvedGrammar.has(note.id),
  ).length;
  return (
    <aside className={styles.sheet}>
      <div
        className={styles.content}
        role="tabpanel"
        id={`pane-${props.tab}`}
        aria-labelledby={`tab-${props.tab}`}
      >
        <PanelContent {...props} />
      </div>
      <SidebarRail
        tab={props.tab}
        setTab={props.setTab}
        fixCount={props.fixes.length}
        grammarCount={grammarCount}
      />
    </aside>
  );
}
