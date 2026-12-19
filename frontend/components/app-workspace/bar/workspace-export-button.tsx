import { ArrowUpRight } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import bar from "./workspace-bar.module.css";

export function WorkspaceExportButton({
  onExport,
  disabled = false,
}: {
  onExport: () => void;
  disabled?: boolean;
}) {
  const { t } = useT();
  return (
    <button
      type="button"
      data-tour="workspace-export"
      className={`${bar.flat} ${bar.compact}`}
      aria-label={t("appWorkspace.export")}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onExport}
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
