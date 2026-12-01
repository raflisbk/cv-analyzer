import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { Pill } from "@/components/app-ui/pill";
import { Tag } from "@/components/app-ui/tag";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { ReportCardHead } from "./report-card-head";
import { reportCols } from "./report-cols";
import rows from "./report-rows.module.css";

export function KeywordsMissingCard({
  missing,
  fixHref,
}: {
  missing: ReportDetail["keywords"]["missing"];
  fixHref: string;
}) {
  const { t } = useT();
  return (
    <Card
      tone="ink"
      span={6}
      className={rows.fillFoot}
      aria-label={t("appReport.keywords.missing")}
    >
      <ReportCardHead title={t("appReport.keywords.missing")}>
        <Tag variant="punk">
          {t("appReport.view.keywords.count", { count: missing.length })}
        </Tag>
      </ReportCardHead>
      <div
        className={`${rows.rows} ${rows.scroll}`}
        style={reportCols("minmax(0,1fr) minmax(60px,110px) auto")}
      >
        {!missing.length && (
          <p className={rows.empty}>{t("appReport.keywords.noneMissing")}</p>
        )}
        {missing.map((keyword) => (
          <div className={rows.row} key={keyword.name}>
            <span className={rows.name}>
              {keyword.name}
              {keyword.posts > 0 && (
                <small>
                  {t("appReport.view.keywords.posts", { count: keyword.posts })}
                </small>
              )}
            </span>
            <span className={rows.bar} aria-hidden="true">
              {keyword.posts > 0 && (
                <i style={{ width: `${Math.min(100, keyword.posts * 10)}%` }} />
              )}
            </span>
            <Pill
              size="sm"
              href={fixHref}
              aria-label={`${t("appReport.view.keywords.add")} ${keyword.name}`}
            >
              {t("appReport.view.keywords.add")}
            </Pill>
          </div>
        ))}
      </div>
      <p className={rows.muted}>{t("appReport.keywords.caption")}</p>
    </Card>
  );
}
