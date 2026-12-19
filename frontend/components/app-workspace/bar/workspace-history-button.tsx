"use client";

import { History } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import { useHistoryDrawerOpen } from "@/hooks/use-app-shell-history-drawer";
import bar from "./workspace-bar.module.css";

export function WorkspaceHistoryButton() {
  const { t } = useT();
  const open = useHistoryDrawerOpen((state) => state.open);
  const setOpen = useHistoryDrawerOpen((state) => state.setOpen);
  const label = t("appWorkspace.chatHistory");
  return (
    <button
      type="button"
      className={`${bar.flat} ${bar.round} ${bar.compact}`}
      aria-label={label}
      title={label}
      aria-pressed={open}
      onClick={() => setOpen(true)}
    >
      <History
        className={bar.historyIcon}
        size={18}
        strokeWidth={2.4}
        aria-hidden="true"
      />
    </button>
  );
}
