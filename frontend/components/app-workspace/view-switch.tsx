"use client";

import { useT } from "@/components/i18n/i18n-provider";
import type { WorkspaceView } from "./workspace-header";
import bar from "./bar/workspace-bar.module.css";

interface Props {
  view: WorkspaceView;
  setView: (view: WorkspaceView) => void;
}

export function ViewSwitch({ view, setView }: Props) {
  const { t } = useT();
  return (
    <nav
      className={bar.nav}
      data-tour="workspace-view-switch"
      aria-label={t("appWorkspace.views.label")}
    >
      {(["editor", "pdf", "report"] as const).map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={view === item}
          onClick={() => setView(item)}
        >
          {t(`appWorkspace.views.${item}`)}
        </button>
      ))}
    </nav>
  );
}
