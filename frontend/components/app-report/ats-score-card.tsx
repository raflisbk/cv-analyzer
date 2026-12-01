"use client";

import { useQuery } from "@tanstack/react-query";
import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { ScoreRing } from "@/components/app-ui/score-ring";
import { Tag } from "@/components/app-ui/tag";
import { getAts } from "@/lib/app-api/ats";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { reportAtsFacts } from "@/lib/app-report/copy";
import { ReportCardHead } from "./report-card-head";
import { ReportAtsDiagram } from "./report-ats-diagram";
import { reportCols } from "./report-cols";
import rows from "./report-rows.module.css";
import lists from "./report-lists.module.css";
import overview from "./report-overview.module.css";

export function AtsScoreCard({
  ats,
  jobId,
}: {
  ats: ReportDetail["ats"];
  jobId: string;
}) {
  const { t } = useT();
  const detail = useQuery({
    queryKey: ["app-ats", jobId],
    queryFn: () => getAts(jobId),
  });
  const facts = reportAtsFacts(t, ats);
  const passed = ats.checks.filter((check) => check.ok).length;
  return (
    <Card
      tone="ink"
      span={5}
      className={rows.scroll}
      aria-label={t("appReport.ats.title")}
    >
      <ReportCardHead title={t("appReport.view.ats.score")} helpKey="atsCard">
        {ats.checks.length > 0 && (
          <Tag variant="punk">
            {t("appReport.view.ats.passed", {
              count: passed,
              total: ats.checks.length,
            })}
          </Tag>
        )}
      </ReportCardHead>
      <div className={overview.ringRow}>
        <ScoreRing
          score={ats.score}
          size={112}
          label={t("appReport.overall.ringLabel", { score: ats.score })}
        />
        <ReportAtsDiagram />
      </div>
      <p className={rows.muted}>
        {facts.length ? facts.join(" · ") : t("appReport.ats.noFacts")}
      </p>
      {Boolean(detail.data?.compat.length) && (
        <div
          className={rows.rows}
          style={reportCols("minmax(0,1fr) 110px 34px")}
          aria-label={t("appReport.view.ats.compat")}
        >
          {detail.data?.compat.map((item) => (
            <div className={rows.row} key={item.system}>
              <span className={rows.name}>{item.system}</span>
              <span className={lists.compat} aria-hidden="true">
                {[1, 2, 3, 4, 5].map((step) => (
                  <i key={step} data-on={step <= item.rating} />
                ))}
              </span>
              <span className={`${rows.value} ${rows.valueSm}`}>
                {t("appReport.view.ats.rating", { count: item.rating })}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
