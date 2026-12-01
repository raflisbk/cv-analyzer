import { useT } from "@/components/i18n/i18n-provider";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { ReportHistoryPoints } from "./report-history-points";
import styles from "./report-charts.module.css";

const WIDTH = 560;
const GRID = [25, 50, 75, 100];
const y = (score: number) => 196 - score * 1.7;

export function ReportHistoryChart({
  versions,
  projectedScore,
}: {
  versions: ReportDetail["versions"];
  projectedScore: number;
}) {
  const { t } = useT();
  const step = (WIDTH - 110) / Math.max(1, versions.length);
  const x = (index: number) => 70 + index * step;
  const last = versions[versions.length - 1];
  return (
    <svg
      className={styles.history}
      viewBox={`0 0 ${WIDTH} 230`}
      role="img"
      aria-label={t("appReport.history.chartLabel", {
        list: versions
          .map((version) => `${version.label} ${version.score}`)
          .join(", "),
        score: projectedScore,
      })}
    >
      {GRID.map((score) => (
        <g key={score}>
          <line
            className={styles.grid}
            x1="34"
            x2={WIDTH - 10}
            y1={y(score)}
            y2={y(score)}
          />
          <text className={styles.axis} x="6" y={y(score) + 4}>
            {score}
          </text>
        </g>
      ))}
      <polyline
        className={styles.line}
        points={versions
          .map((version, index) => `${x(index)},${y(version.score)}`)
          .join(" ")}
      />
      {last && (
        <line
          className={styles.projection}
          x1={x(versions.length - 1)}
          y1={y(last.score)}
          x2={x(versions.length)}
          y2={y(projectedScore)}
        />
      )}
      <ReportHistoryPoints
        versions={versions}
        projectedScore={projectedScore}
        x={x}
        y={y}
      />
    </svg>
  );
}
