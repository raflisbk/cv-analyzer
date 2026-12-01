import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { Pill } from "@/components/app-ui/pill";
import { Tag } from "@/components/app-ui/tag";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { ReportCardHead } from "./report-card-head";
import { reportCols } from "./report-cols";
import rows from "./report-rows.module.css";
import lists from "./report-lists.module.css";

export function AtsChecksCard({
  checks,
  onExport,
}: {
  checks: ReportDetail["ats"]["checks"];
  onExport: () => void;
}) {
  const { t } = useT();
  return (
    <Card
      tone="white"
      span={7}
      className={rows.fill}
      aria-label={t("appReport.view.ats.checks")}
    >
      <ReportCardHead title={t("appReport.view.ats.checks")}>
        <Pill size="sm" onClick={onExport}>
          {t("appReport.view.ats.switch")}
        </Pill>
      </ReportCardHead>
      <div
        className={`${rows.rows} ${rows.scroll}`}
        style={reportCols("22px minmax(0,1fr) auto")}
      >
        {!checks.length && (
          <p className={rows.empty}>{t("appReport.ats.noChecks")}</p>
        )}
        {checks.map((check) => (
          <div className={rows.row} key={check.text}>
            <svg
              className={`${lists.icon} ${check.ok ? lists.ok : lists.bad}`}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d={check.ok ? "M8 12.5l3 3 5-6" : "M12 8v5M12 16.5v.1"} />
            </svg>
            <span className={rows.name}>{check.text}</span>
            <Tag variant={check.ok ? "white" : "red"}>
              {t(
                check.ok
                  ? "appReport.view.ats.pass"
                  : "appReport.view.ats.check",
              )}
            </Tag>
          </div>
        ))}
      </div>
    </Card>
  );
}
