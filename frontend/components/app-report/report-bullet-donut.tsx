import { useT } from "@/components/i18n/i18n-provider";
import styles from "./report-charts.module.css";

const RADIUS = 40;
const LENGTH = 2 * Math.PI * RADIUS;
const KINDS = ["strong", "fair", "weak"] as const;

export function ReportBulletDonut({
  counts,
}: {
  counts: { strong: number; fair: number; weak: number };
}) {
  const { t } = useT();
  const total = counts.strong + counts.fair + counts.weak;
  let offset = 0;
  return (
    <svg
      className={styles.donut}
      viewBox="0 0 100 100"
      role="img"
      aria-label={t("appReport.strength.donutLabel", counts)}
    >
      <circle className={styles.donutTrack} cx="50" cy="50" r={RADIUS} />
      {total > 0 &&
        KINDS.filter((kind) => counts[kind] > 0).map((kind) => {
          const length = Math.max(0, (LENGTH * counts[kind]) / total - 2);
          const segment = (
            <circle
              key={kind}
              className={`${styles.donutTrack} ${styles[kind]}`}
              cx="50"
              cy="50"
              r={RADIUS}
              strokeLinecap="round"
              strokeDasharray={`${length.toFixed(1)} ${(LENGTH - length).toFixed(1)}`}
              strokeDashoffset={(-offset).toFixed(1)}
              transform="rotate(-90 50 50)"
            />
          );
          offset += length + 2;
          return segment;
        })}
      <text
        className={styles.donutTotal}
        x="50"
        y="55"
        textAnchor="middle"
        fontSize="24"
      >
        {total}
      </text>
    </svg>
  );
}
