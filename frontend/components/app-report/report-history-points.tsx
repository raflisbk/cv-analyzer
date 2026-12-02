import { useT } from "@/components/i18n/i18n-provider";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import styles from "./report-charts.module.css";

export function ReportHistoryPoints({
  versions,
  projectedScore,
  x,
  y,
}: {
  versions: ReportDetail["versions"];
  projectedScore: number;
  x: (index: number) => number;
  y: (score: number) => number;
}) {
  const { t } = useT();
  const end = versions.length;
  return (
    <>
      {versions.map((version, index) => (
        <g key={version.label}>
          <circle
            className={styles.dotPoint}
            cx={x(index)}
            cy={y(version.score)}
            r="6"
          />
          <text
            className={styles.point}
            x={x(index)}
            y={y(version.score) - 14}
            textAnchor="middle"
            fontSize="18"
          >
            {version.score}
          </text>
          <text
            className={styles.tick}
            x={x(index)}
            y="222"
            textAnchor="middle"
          >
            {version.label}
          </text>
        </g>
      ))}
      <circle
        className={styles.dotProjected}
        cx={x(end)}
        cy={y(projectedScore)}
        r="10"
      />
      <text
        className={`${styles.point} ${styles.projected}`}
        x={x(end)}
        y={y(projectedScore) - 16}
        textAnchor="middle"
        fontSize="18"
      >
        {projectedScore}
      </text>
      <text
        className={`${styles.tick} ${styles.tickProjected}`}
        x={x(end) + 12}
        y="222"
        textAnchor="end"
      >
        {t("appReport.history.afterFixes")}
      </text>
    </>
  );
}
