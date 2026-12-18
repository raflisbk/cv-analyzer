"use client";

import { useT } from "@/components/i18n/i18n-provider";
import type { WorkspaceView } from "./workspace-header";
import bar from "./bar/workspace-bar.module.css";

interface Props {
  view: WorkspaceView;
  setView: (view: WorkspaceView) => void;
  locked?: readonly WorkspaceView[];
}

function ViewLabel({ item }: { item: WorkspaceView }) {
  const { t } = useT();
  if (item !== "report") {
    return t(`appWorkspace.views.${item}`);
  }
  return (
    <>
      <span className={bar.labelLong}>{t("appWorkspace.views.report")}</span>
      <span className={bar.labelShort} aria-hidden="true">
        {t("appWorkspace.views.reportShort")}
      </span>
    </>
  );
}

export function ViewSwitch({ view, setView, locked = [] }: Props) {
  const { t } = useT();
  return (
    <nav
      className={bar.nav}
      data-tour="workspace-view-switch"
      aria-label={t("appWorkspace.views.label")}
    >
      {(["editor", "pdf", "report"] as const).map((item) => {
        const isLocked = locked.includes(item);
        return (
          <button
            key={item}
            type="button"
            aria-label={t(`appWorkspace.views.${item}`)}
            aria-pressed={view === item}
            aria-disabled={isLocked || undefined}
            onClick={isLocked ? undefined : () => setView(item)}
          >
            <ViewLabel item={item} />
          </button>
        );
      })}
    </nav>
  );
}
