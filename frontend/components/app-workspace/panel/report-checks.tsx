import { useT } from "@/components/i18n/i18n-provider";
import { StatusRow } from "../sidebar/status-row";

export function ReportChecks({ fixCount }: { fixCount: number }) {
  const { t } = useT();
  return (
    <>
      <StatusRow>{t("appWorkspacePanel.report.checkStructure")}</StatusRow>
      <StatusRow>{t("appWorkspacePanel.report.checkSkills")}</StatusRow>
      <StatusRow tone={fixCount ? "warn" : "ok"}>
        {t("appWorkspacePanel.report.fixesLeft", { count: fixCount })}
      </StatusRow>
    </>
  );
}
