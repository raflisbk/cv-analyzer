import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { Pill } from "@/components/app-ui/pill";
import { reportSectionName, reportSectionNote } from "@/lib/app-report/copy";
import { weakestSection } from "@/lib/app-report/sections";
import type { ReportSectionProps } from "./report-section-props";
import { ReportCardHead } from "./report-card-head";
import { reportCols } from "./report-cols";
import rows from "./report-rows.module.css";

export function ReportSections({ data, editorHref }: ReportSectionProps) {
  const { t } = useT();
  const weakest = weakestSection(data);
  const weakestName = weakest ? reportSectionName(t, weakest) : "";
  return (
    <>
      <Card
        tone="white"
        span={weakest ? 8 : 12}
        className={rows.fill}
        aria-label={t("appReport.sections.title")}
      >
        <ReportCardHead
          title={t("appReport.sections.title")}
          helpKey="sections"
        >
          <span className={rows.muted}>{t("appReport.sections.caption")}</span>
        </ReportCardHead>
        <div
          className={`${rows.rows} ${rows.scroll}`}
          style={reportCols("minmax(0,1.2fr) minmax(0,1fr) 44px")}
        >
          {!data.sections.length && (
            <p className={rows.empty}>{t("appReport.sections.none")}</p>
          )}
          {data.sections.map((section) => (
            <div className={rows.row} key={section.name}>
              <span className={rows.name}>
                {reportSectionName(t, section)}
                <small>{reportSectionNote(t, section)}</small>
              </span>
              <span
                className={rows.bar}
                role="img"
                aria-label={t("appReport.sections.label", {
                  name: reportSectionName(t, section),
                  score: section.score,
                })}
              >
                <i
                  className={section.score < 70 ? rows.low : ""}
                  style={{ width: `${section.score}%` }}
                />
              </span>
              <span className={rows.value}>{section.score}</span>
            </div>
          ))}
        </div>
      </Card>
      {weakest && (
        <Card tone="red" span={4} aria-label={weakestName}>
          <h3 className={rows.cardTitle}>
            {t(
              weakest.score > 0
                ? "appReport.view.sections.strengthen"
                : "appReport.view.sections.add",
              {
                name: weakestName,
              },
            )}
            .
          </h3>
          <p className={rows.muted}>{reportSectionNote(t, weakest)}</p>
          <Pill size="sm" href={editorHref} className={rows.start}>
            {t("appReport.view.sections.write")}
          </Pill>
        </Card>
      )}
    </>
  );
}
