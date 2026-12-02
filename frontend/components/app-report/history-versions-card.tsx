import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { Tag } from "@/components/app-ui/tag";
import { useAppReportFormat } from "@/hooks/use-app-report-format";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { versionSummaryText } from "@/lib/app-report/version-summary";
import { ReportCardHead } from "./report-card-head";
import { reportCols } from "./report-cols";
import rows from "./report-rows.module.css";

export function HistoryVersionsCard({ data }: { data: ReportDetail }) {
  const { t } = useT();
  const { date, delta } = useAppReportFormat();
  const { versions } = data;
  const last = versions[versions.length - 1];
  return (
    <Card
      tone="blush"
      span={5}
      className={rows.fillFoot}
      aria-label={t("appReport.view.history.versions")}
    >
      <ReportCardHead title={t("appReport.view.history.versions")}>
        <Tag>
          {t("appReport.view.history.analyzedCount", {
            count: versions.length,
          })}
        </Tag>
      </ReportCardHead>
      <div
        className={`${rows.rows} ${rows.scroll}`}
        style={reportCols("76px minmax(0,1fr) 44px 40px")}
      >
        {!versions.length && (
          <p className={rows.empty}>{t("appReport.history.none")}</p>
        )}
        {versions.map((version, index) => {
          const change =
            index > 0 ? version.score - versions[index - 1].score : null;
          return (
            <div className={rows.row} key={version.label}>
              <span className={rows.name}>{version.label}</span>
              <span className={rows.name}>
                {date(version.at)}
                <small>{versionSummaryText(t, version, change)}</small>
              </span>
              <span className={rows.value}>{version.score}</span>
              <span
                className={`${rows.delta} ${change && change > 0 ? rows.up : ""}`}
              >
                {change === null ? "" : delta(change)}
              </span>
            </div>
          );
        })}
        <div className={rows.row}>
          <span className={rows.name}>{t("appReport.history.next")}</span>
          <span className={rows.name}>
            <small>
              {t("appReport.history.lift", { score: data.projectedScore })}
            </small>
          </span>
          <span className={rows.value}>{data.projectedScore}</span>
          <span className={`${rows.delta} ${rows.up}`}>
            {last ? delta(data.projectedScore - last.score) : ""}
          </span>
        </div>
      </div>
      <p className={rows.muted}>{t("appReport.history.caption")}</p>
    </Card>
  );
}
