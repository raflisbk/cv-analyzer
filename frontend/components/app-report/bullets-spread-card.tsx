import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { bulletCounts } from "@/lib/app-report/sections";
import { ReportCardHead } from "./report-card-head";
import { ReportBulletDonut } from "./report-bullet-donut";
import { reportCols } from "./report-cols";
import rows from "./report-rows.module.css";
import charts from "./report-charts.module.css";
import lists from "./report-lists.module.css";

const KINDS = ["strong", "fair", "weak"] as const;

export function BulletsSpreadCard({
  bullets,
}: {
  bullets: ReportDetail["bullets"];
}) {
  const { t } = useT();
  const counts = bulletCounts(bullets);
  return (
    <Card
      tone="ink"
      span={4}
      className={rows.scroll}
      aria-label={t("appReport.view.bullets.spread")}
    >
      <ReportCardHead
        title={t("appReport.view.bullets.spread")}
        helpKey="bullets"
      />
      <ReportBulletDonut counts={counts} />
      <div className={rows.rows} style={reportCols("12px minmax(0,1fr) 30px")}>
        {KINDS.map((kind) => (
          <div className={rows.row} key={kind}>
            <i className={`${rows.swatch} ${charts[kind]}`} />
            <span className={rows.name}>{t(`appReport.bullets.${kind}`)}</span>
            <span className={`${rows.value} ${rows.valueSm}`}>
              {counts[kind]}
            </span>
          </div>
        ))}
      </div>
      {(["weak", "strong"] as const).map((kind) => {
        const item = bullets.find((bullet) => bullet.strength === kind);
        return (
          item && (
            <p key={kind} className={lists.quote}>
              <strong>
                {t(
                  kind === "weak"
                    ? "appReport.strength.weakest"
                    : "appReport.strength.strongest",
                )}
              </strong>
              “{item.text}”
            </p>
          )
        );
      })}
    </Card>
  );
}
