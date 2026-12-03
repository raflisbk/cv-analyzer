import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import type { ScoreResult } from "@/lib/types";
import { PaneFrame } from "../sidebar/pane-frame";
import { ReportChecks } from "./report-checks";
import { ReportStatus } from "./report-status";
import { ReportSummary } from "./report-summary";

interface Props {
  scores: ScoreResult | null | undefined;
  fileName: string;
  error?: boolean;
  retry?: () => void;
  openFixes: () => void;
  openReport: () => void;
  fixCount: number;
  bonus: number;
}

export function ReportPane({
  scores,
  fileName,
  error,
  retry,
  openFixes,
  openReport,
  fixCount,
  bonus,
}: Props) {
  const { t } = useT();
  const ready = Boolean(scores) && !error;
  const footer = ready ? (
    <>
      <Pill variant="ink" onClick={openFixes}>
        {t("appWorkspacePanel.report.review", { count: fixCount })}
      </Pill>
      <Pill onClick={openReport}>
        {t("appWorkspacePanel.sidebar.report.full")}
      </Pill>
    </>
  ) : undefined;
  return (
    <PaneFrame
      title={t("appWorkspace.tabs.report")}
      subtitle={t("appWorkspacePanel.sidebar.report.subtitle", {
        file: fileName,
      })}
      help="paneReport"
      footer={footer}
    >
      {scores && !error ? (
        <>
          <ReportSummary scores={scores} bonus={bonus} />
          <ReportChecks fixCount={fixCount} />
        </>
      ) : (
        <ReportStatus error={error} retry={retry} />
      )}
    </PaneFrame>
  );
}
