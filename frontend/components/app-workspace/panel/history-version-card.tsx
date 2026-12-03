import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import { Tag } from "@/components/app-ui/tag";
import type { VersionData } from "@/lib/app-api/history.types";
import { versionSummaryText } from "@/lib/app-report/version-summary";
import { useAppReportFormat } from "@/hooks/use-app-report-format";
import pane from "../sidebar/pane.module.css";

export function HistoryVersionCard({
  version,
  onCompare,
  onRestore,
}: {
  version: VersionData;
  onCompare: () => void;
  onRestore: () => void;
}) {
  const { t } = useT();
  const { dateTime } = useAppReportFormat();
  return (
    <article className={pane.box}>
      <div className={pane.boxHead}>
        <h3>
          {version.label} · {dateTime(version.at)}
        </h3>
        {version.current && (
          <Tag variant="ink">{t("appWorkspacePanel.history.current")}</Tag>
        )}
      </div>
      <p className={pane.muted}>
        {t("appWorkspacePanel.history.score", { score: version.score })}
        {version.delta !== null && ` (+${version.delta})`}.{" "}
        {versionSummaryText(t, version, version.delta)}
      </p>
      <div className={pane.actions}>
        <Pill size="sm" onClick={onCompare}>
          {version.current
            ? t("appWorkspacePanel.history.changes")
            : t("appWorkspacePanel.history.compare")}
        </Pill>
        {!version.current && (
          <Pill size="sm" onClick={onRestore}>
            {t("appWorkspacePanel.history.restore")}
          </Pill>
        )}
      </div>
    </article>
  );
}
