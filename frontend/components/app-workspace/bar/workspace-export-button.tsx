import { ArrowUpRight } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import bar from "./workspace-bar.module.css";

export function WorkspaceExportButton({ onExport }: { onExport: () => void }) {
  const { t } = useT();
  return (
    <button
      type="button"
      data-tour="workspace-export"
      className={bar.flat}
      aria-label={t("appWorkspace.export")}
      onClick={onExport}
    >
      <ArrowUpRight
        className={bar.exportIcon}
        size={18}
        strokeWidth={2.4}
        aria-hidden="true"
      />
      <span className={bar.exportLabel}>{t("appWorkspace.export")}</span>
    </button>
  );
}
