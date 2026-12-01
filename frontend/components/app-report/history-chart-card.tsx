import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { ReportCardHead } from "./report-card-head";
import { ReportHistoryChart } from "./report-history-chart";
import rows from "./report-rows.module.css";
import charts from "./report-charts.module.css";

export function HistoryChartCard({
  versions,
  projectedScore,
}: {
  versions: ReportDetail["versions"];
  projectedScore: number;
}) {
  const { t } = useT();
  return (
    <Card
      tone="ink"
      span={7}
      className={rows.fill}
      aria-label={t("appReport.history.title")}
    >
      <ReportCardHead
        title={t("appReport.view.history.chart")}
        helpKey="history"
      >
        <span className={rows.legend}>
          <span>
            <i className={`${rows.swatch} ${charts.fair}`} />
            {t("appReport.view.history.analyzed")}
          </span>
          <span>
            <i className={`${rows.swatch} ${charts.strong}`} />
            {t("appReport.view.history.projected")}
          </span>
        </span>
      </ReportCardHead>
      <ReportHistoryChart versions={versions} projectedScore={projectedScore} />
    </Card>
  );
}
