import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { Tag } from "@/components/app-ui/tag";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { reportMetric } from "@/lib/app-report/copy";
import { ReportCardHead } from "./report-card-head";
import { reportCols } from "./report-cols";
import rows from "./report-rows.module.css";

function writingSignals(data: ReportDetail) {
  const seen = new Set<string>();
  return data.dimensions
    .flatMap((dimension) => dimension.metrics)
    .filter((metric) => {
      const id = metric.key ?? metric.label;
      const fresh = !seen.has(id);
      seen.add(id);
      return fresh;
    });
}

export function KeywordsPresentCard({ data }: { data: ReportDetail }) {
  const { t } = useT();
  const { present, total } = data.keywords;
  return (
    <Card
      tone="blush"
      span={6}
      className={rows.scroll}
      id="report-keywords-present"
      aria-label={t("appReport.keywords.label")}
    >
      <ReportCardHead
        title={t("appReport.view.keywords.present")}
        helpKey="keywords"
      >
        <Tag>
          {t("appReport.view.keywords.count", { count: present.length })}
        </Tag>
      </ReportCardHead>
      {total > 0 && (
        <p className={rows.muted}>
          {t("appReport.keywords.summary", { present: present.length, total })}
        </p>
      )}
      <div className={rows.chips}>
        {!present.length && (
          <p className={rows.empty}>{t("appReport.keywords.none")}</p>
        )}
        {present.map((keyword) => (
          <span className={rows.chip} key={keyword.name}>
            {keyword.name} ×{keyword.count}
          </span>
        ))}
      </div>
      <h3 className={rows.cardTitle}>{t("appReport.view.keywords.signals")}</h3>
      <div
        className={rows.rows}
        style={reportCols("minmax(0,1fr) minmax(60px,120px) 64px")}
      >
        {writingSignals(data).map((metric) => {
          const shown = reportMetric(t, metric);
          return (
            <div className={rows.row} key={metric.key ?? metric.label}>
              <span className={rows.name}>{shown.label}</span>
              <span className={rows.bar} aria-hidden="true">
                <i
                  className={metric.percent < 70 ? rows.low : ""}
                  style={{ width: `${metric.percent}%` }}
                />
              </span>
              <span className={`${rows.value} ${rows.valueSm}`}>
                {shown.value}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
