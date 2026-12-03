"use client";

import { useRef } from "react";
import type { KeyboardEvent } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { nextTabIndex } from "@/lib/app-workspace/tabs";
import type { WorkspaceTab } from "../workspace-panel";
import { SidebarTab } from "./sidebar-tab";
import styles from "./sidebar.module.css";

const tabs: { key: WorkspaceTab; icon: string }[] = [
  { key: "report", icon: "/app/icons/report.webp" },
  { key: "fixes", icon: "/app/icons/fixes.webp" },
  { key: "ats", icon: "/app/icons/ats.webp" },
  { key: "match", icon: "/app/icons/job-match.webp" },
  { key: "grammar", icon: "/app/icons/grammar.webp" },
  { key: "history", icon: "/app/icons/history.webp" },
  { key: "chat", icon: "/app/icons/chat.webp" },
];

const verticalKeys: Record<string, string> = {
  ArrowDown: "ArrowRight",
  ArrowUp: "ArrowLeft",
};

interface Props {
  tab: WorkspaceTab;
  setTab: (tab: WorkspaceTab) => void;
  fixCount: number;
  grammarCount: number;
}

export function SidebarRail({ tab, setTab, fixCount, grammarCount }: Props) {
  const { t } = useT();
  const rail = useRef<HTMLDivElement>(null);
  const counts: Partial<Record<WorkspaceTab, number>> = {
    fixes: fixCount,
    grammar: grammarCount,
  };
  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const key = verticalKeys[event.key] ?? event.key;
    const next = nextTabIndex(key, index, tabs.length);
    if (next === null) {
      return;
    }
    event.preventDefault();
    setTab(tabs[next].key);
    rail.current
      ?.querySelectorAll<HTMLButtonElement>("[role=tab]")
      [next]?.focus();
  }
  return (
    <div
      ref={rail}
      className={styles.rail}
      role="tablist"
      aria-orientation="vertical"
      aria-label={t("appWorkspace.tabs.label")}
      data-tour="workspace-panel-tabs"
    >
      {tabs.map(({ key, icon }, index) => (
        <SidebarTab
          key={key}
          value={key}
          icon={icon}
          label={t(`appWorkspacePanel.sidebar.rail.${key}`)}
          name={t(`appWorkspace.tabs.${key}`)}
          count={counts[key] ?? 0}
          countLabel={t("appWorkspacePanel.sidebar.badge", {
            count: counts[key] ?? 0,
          })}
          selected={tab === key}
          onSelect={() => setTab(key)}
          onKeyDown={(event) => moveFocus(event, index)}
        />
      ))}
    </div>
  );
}
