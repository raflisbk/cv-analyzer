"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { usePathy } from "@/components/pathy/pathy-context";
import { Card } from "@/components/app-ui/card";
import { Pill } from "@/components/app-ui/pill";
import { Tag } from "@/components/app-ui/tag";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { reportFixAction } from "@/lib/app-report/fix-action";
import { reportFixTitle } from "@/lib/app-report/copy";
import { reportFixActionLabel } from "./fix-action-label";
import { ReportCardHead } from "./report-card-head";
import { reportCols } from "./report-cols";
import rows from "./report-rows.module.css";
import styles from "./report-overview.module.css";

const SHOWN = 3;

export function OverviewFixesCard({
  data,
  jobId,
  fixHref,
}: {
  data: ReportDetail;
  jobId: string;
  fixHref: string;
}) {
  const { t } = useT();
  const pathy = usePathy();
  const rest = data.fixes.length - SHOWN;
  return (
    <Card
      tone="blush"
      span={7}
      aria-label={t("appReport.view.overview.startHere")}
    >
      <ReportCardHead
        title={t("appReport.view.overview.startHere")}
        helpKey="verdict"
      >
        {data.fixes.length > 0 && (
          <span className={rows.hand}>{t("appReport.view.overview.easy")}</span>
        )}
      </ReportCardHead>
      <div className={rows.rows} style={reportCols("30px minmax(0,1fr) auto")}>
        {!data.fixes.length && (
          <p className={rows.empty}>{t("appReport.fixesCard.none")}</p>
        )}
        {data.fixes.slice(0, SHOWN).map((fix, index) => {
          const action = reportFixAction(fix, jobId, index);
          return (
            <div
              className={rows.row}
              key={fix.title}
              onMouseEnter={
                index === 0 ? () => pathy.react("idea", fix.text) : undefined
              }
            >
              <span className={rows.num}>{index + 1}</span>
              <span className={rows.name}>
                {reportFixTitle(t, fix)}
                <small className={styles.fixText}>{fix.text}</small>
              </span>
              <span className={`${rows.actions} ${rows.nowrap}`}>
                {fix.points > 0 && <Tag variant="points">+{fix.points}</Tag>}
                <Pill
                  size="sm"
                  variant={index ? "white" : "ink"}
                  href={action.href}
                >
                  {reportFixActionLabel(t, action.label)}
                </Pill>
              </span>
            </div>
          );
        })}
      </div>
      {rest > 0 && (
        <div className={rows.actions}>
          <Pill size="sm" href={fixHref}>
            {t("appReport.view.overview.seeMore", { count: rest })}
          </Pill>
        </div>
      )}
    </Card>
  );
}
