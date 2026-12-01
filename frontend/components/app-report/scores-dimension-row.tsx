"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import { useAppReportFormat } from "@/hooks/use-app-report-format";
import type { ReportDimension } from "@/lib/app-api/report-detail.types";
import { reportEvidenceNote, reportHint } from "@/lib/app-report/copy";
import { reportWeights } from "@/lib/app-report/format";
import rows from "./report-rows.module.css";
import styles from "./report-lists.module.css";

export function ScoresDimensionRow({
  dimension,
  fixHref,
}: {
  dimension: ReportDimension;
  fixHref: string;
}) {
  const { t } = useT();
  const { delta } = useAppReportFormat();
  const [open, setOpen] = useState(false);
  const change = dimension.score - dimension.previous;
  const name = t(`appReport.dimensions.${dimension.key}`);
  return (
    <div
      className={`${rows.row} ${rows.top}`}
      aria-label={t("appReport.dimensions.aria", { name })}
      role="group"
    >
      <div className={rows.name}>
        {name}
        <small>
          {t("appReport.dimensions.drag", { hint: reportHint(t, dimension) })}
        </small>
        <span className={`${rows.bar} ${styles.gapBar}`} aria-hidden="true">
          <i
            className={dimension.score < 70 ? rows.low : ""}
            style={{ width: `${dimension.score}%` }}
          />
        </span>
        <span className={rows.actions}>
          <Pill size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
            {t("appReport.dimensions.evidence", {
              count: dimension.evidence.length,
            })}
          </Pill>
          <Pill size="sm" href={fixHref}>
            {t("appReport.dimensions.fix")}
          </Pill>
        </span>
        {open && (
          <ul className={styles.evidence}>
            {dimension.evidence.map((item) => (
              <li key={item.text} data-positive={item.positive}>
                {item.text}
                <small>{reportEvidenceNote(t, item)}</small>
              </li>
            ))}
          </ul>
        )}
      </div>
      <span
        className={rows.delta}
        title={t("appReport.dimensions.weight", {
          percent: reportWeights[dimension.key],
        })}
      >
        {t("appReport.view.scores.weight", {
          percent: reportWeights[dimension.key],
        })}
      </span>
      <span
        className={`${rows.delta} ${change > 0 ? rows.up : ""}`}
        title={t("appReport.dimensions.vsPrevious", { delta: delta(change) })}
      >
        {delta(change)}
      </span>
      <span className={rows.value}>{dimension.score}</span>
    </div>
  );
}
