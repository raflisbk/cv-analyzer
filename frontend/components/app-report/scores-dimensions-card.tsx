import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import type { ReportDimension } from "@/lib/app-api/report-detail.types";
import { ReportCardHead } from "./report-card-head";
import { ScoresDimensionRow } from "./scores-dimension-row";
import { reportCols } from "./report-cols";
import rows from "./report-rows.module.css";

export function ScoresDimensionsCard({
  dimensions,
  fixHref,
}: {
  dimensions: ReportDimension[];
  fixHref: string;
}) {
  const { t } = useT();
  return (
    <Card
      tone="white"
      span={7}
      className={rows.fill}
      aria-label={t("appReport.view.scores.dims")}
    >
      <ReportCardHead title={t("appReport.view.scores.dims")} helpKey="dims">
        <span className={rows.muted}>{t("appReport.view.scores.columns")}</span>
      </ReportCardHead>
      <div
        className={`${rows.rows} ${rows.scroll}`}
        style={reportCols("minmax(0,1fr) 44px 52px 44px")}
      >
        {dimensions.map((dimension) => (
          <ScoresDimensionRow
            key={dimension.key}
            dimension={dimension}
            fixHref={fixHref}
          />
        ))}
      </div>
    </Card>
  );
}
