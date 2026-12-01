import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import type { GrammarData } from "@/lib/app-api/grammar.types";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { grammarTotal } from "@/lib/app-report/sections";
import { ReportCardHead } from "./report-card-head";
import rows from "./report-rows.module.css";

const TYPES = ["spelling", "grammar", "style"] as const;

export function LanguageCountsCard({
  counts,
  stats,
}: {
  counts: ReportDetail["grammar"];
  stats?: GrammarData["stats"];
}) {
  const { t } = useT();
  const readability = stats
    ? [
        ["grade", stats.readingGrade],
        ["words", stats.wordsPerSentence],
        ["passive", stats.passiveLines],
        ["tone", stats.tone],
      ]
    : [];
  return (
    <Card
      tone="blush"
      span={5}
      className={rows.scroll}
      aria-label={t("appReport.grammar.title")}
    >
      <ReportCardHead
        title={t("appReport.view.language.byType")}
        helpKey="grammar"
      />
      <div className={rows.actions}>
        {TYPES.map((type) => (
          <div key={type} className={rows.typeCount}>
            <strong className={rows.bignum}>{counts[type]}</strong>
            <span className={rows.muted}>{t(`appReport.grammar.${type}`)}</span>
          </div>
        ))}
      </div>
      <p className={rows.muted}>
        {t("appReport.grammar.notes", { count: grammarTotal(counts) })}
      </p>
      {readability.length > 0 && (
        <>
          <h3 className={rows.cardTitle}>
            {t("appReport.view.language.readability")}
          </h3>
          <div className={rows.rows}>
            {readability.map(([key, value]) => (
              <div className={rows.row} key={key}>
                <span className={rows.name}>
                  {t(`appReport.view.language.${key}`)}
                </span>
                <span className={`${rows.value} ${rows.valueSm}`}>{value}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
