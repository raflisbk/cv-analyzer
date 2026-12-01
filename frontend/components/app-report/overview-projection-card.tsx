import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { Pill } from "@/components/app-ui/pill";
import { ScoreRing } from "@/components/app-ui/score-ring";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { ReportCardHead } from "./report-card-head";
import rows from "./report-rows.module.css";
import styles from "./report-overview.module.css";

export function OverviewProjectionCard({
  data,
  fixHref,
}: {
  data: ReportDetail;
  fixHref: string;
}) {
  const { t } = useT();
  return (
    <Card
      tone="red"
      span={5}
      aria-label={t("appReport.view.overview.allApplied")}
    >
      <ReportCardHead
        title={t("appReport.view.overview.allApplied")}
        helpKey="fixesCard"
      />
      <div className={styles.ringRow}>
        <ScoreRing
          score={data.projectedScore}
          label={t("appReport.overall.ringLabel", {
            score: data.projectedScore,
          })}
          track="color-mix(in srgb, var(--ui-snow) 25%, transparent)"
        />
        <div className={styles.ringNotes}>
          <p className={rows.muted}>
            {t("appReport.view.overview.rise", {
              points: Math.max(0, data.projectedScore - data.score),
              score: data.score,
            })}
          </p>
          <Pill size="sm" href={fixHref}>
            {t("appReport.fixesCard.review")}
          </Pill>
        </div>
      </div>
    </Card>
  );
}
