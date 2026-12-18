import { useT } from "@/components/i18n/i18n-provider";
import bar from "./bar/workspace-bar.module.css";

function saveStateKey(saveState: string): string {
  if (saveState === "saving" || saveState === "unsaved") {
    return "appWorkspace.saving";
  }
  return saveState === "error"
    ? "appWorkspace.saveFailed"
    : "appWorkspace.saved";
}

export function WorkspaceTitle({
  name,
  role,
  version,
  saveState,
}: {
  name: string;
  role: string;
  version?: string;
  saveState?: string;
}) {
  const { t } = useT();
  const status = saveState ? t(saveStateKey(saveState)) : undefined;
  return (
    <div className={bar.name}>
      <h1 className={bar.title} title={name}>
        {name}
      </h1>
      <span className={bar.meta} aria-live="polite">
        {[role.trim(), version?.trim(), status].filter(Boolean).join(" · ")}
      </span>
    </div>
  );
}
