import { useT } from "@/components/i18n/i18n-provider";
import LoadingSkeleton from "@/components/app-shell/loading-skeleton";
import { PaneError } from "../sidebar/pane-error";

export function ReportStatus({
  error,
  retry,
}: {
  error?: boolean;
  retry?: () => void;
}) {
  const { t } = useT();
  return error ? (
    <PaneError message={t("appWorkspacePanel.report.error")} retry={retry} />
  ) : (
    <LoadingSkeleton label={t("appWorkspacePanel.report.processing")} />
  );
}
