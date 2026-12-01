"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { ScoreRing } from "@/components/app-ui/score-ring";
import { Tag } from "@/components/app-ui/tag";
import { YellowBars } from "@/components/app-ui/yellow-bars";
import { useAppReportFormat } from "@/hooks/use-app-report-format";
import { useAppReportScoreReveal } from "@/hooks/use-app-report-score-reveal";
import { USE_APP_MOCKS } from "@/lib/app-api/mode";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { reportFacts } from "@/lib/app-report/copy";
import { ReportCardHead } from "./report-card-head";
import rows from "./report-rows.module.css";
import styles from "./report-overview.module.css";

export function OverviewScoreCard({ data }: { data: ReportDetail }) {
  const shown = useAppReportScoreReveal(data.score);
  const { t } = useT();
  const { delta } = useAppReportFormat();
  const ranked = Boolean(data.role?.trim()) && data.topPercent > 0;
  return (
    <Card
      tone="ink"
      span={5}
      className={styles.spread}
      data-tour="report-scores"
      aria-label={t("appReport.view.overview.score")}
    >
      <ReportCardHead
        title={t(
          USE_APP_MOCKS
            ? "appReport.overall.titleSample"
            : "appReport.view.overview.score",
        )}
        helpKey="overall"
      >
        {ranked && (
          <Tag variant="punk">
            {t("appReport.view.overview.top", { percent: data.topPercent })}
          </Tag>
        )}
      </ReportCardHead>
      <div className={styles.ringRow}>
        <ScoreRing
          score={shown}
          label={t("appReport.overall.ringLabel", { score: data.score })}
        />
        <div className={styles.ringNotes}>
          {data.versions.length > 1 && (
            <Tag variant="white">
              {t("appReport.hero.since", {
                delta: delta(data.score - data.previousScore),
              })}
            </Tag>
          )}
          <p className={rows.muted}>
            {[data.role?.trim(), t("appReport.view.overview.meta")]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p className={rows.muted}>{reportFacts(t, data).join(" · ")}</p>
        </div>
      </div>
      <YellowBars
        bars={data.dimensions.map((item) => ({
          label: t(`appReport.dimensions.${item.key}`),
          value: item.score,
        }))}
      />
    </Card>
  );
}
