import { useT } from "@/components/i18n/i18n-provider";
import type { ReportDimension } from "@/lib/app-api/report-detail.types";
import styles from "./report-charts.module.css";

const CENTER = 130;
const RADIUS = 92;
const LABELS: [number, number, "middle" | "start" | "end"][] = [
  [130, 18, "middle"],
  [234, 135, "start"],
  [130, 256, "middle"],
  [26, 135, "end"],
];

function polygon(values: number[]) {
  return values
    .map((value, index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / values.length;
      const radius = (RADIUS * value) / 100;
      return `${(CENTER + radius * Math.cos(angle)).toFixed(1)},${(CENTER + radius * Math.sin(angle)).toFixed(1)}`;
    })
    .join(" ");
}

export function ReportRadar({
  dimensions,
  showPrevious,
}: {
  dimensions: ReportDimension[];
  showPrevious: boolean;
}) {
  const { t } = useT();
  const name = (item: ReportDimension) => t(`appReport.dimensions.${item.key}`);
  return (
    <svg
      className={styles.radar}
      viewBox="-110 0 480 270"
      role="img"
      aria-label={t("appReport.radar.label", {
        list: dimensions
          .map((item) => `${name(item)} ${item.score}`)
          .join(", "),
      })}
    >
      {[25, 50, 75, 100].map((ring) => (
        <polygon
          key={ring}
          className={styles.grid}
          points={polygon(dimensions.map(() => ring))}
        />
      ))}
      {showPrevious && (
        <polygon
          className={styles.previous}
          points={polygon(dimensions.map((item) => item.previous))}
        />
      )}
      <polygon
        className={styles.current}
        points={polygon(dimensions.map((item) => item.score))}
      />
      {dimensions.map((item, index) => {
        const [x, y, anchor] = LABELS[index % LABELS.length];
        return (
          <text
            key={item.key}
            x={x}
            y={y}
            textAnchor={anchor}
            className={styles.label}
          >
            {name(item)}{" "}
            <tspan className={styles.labelValue}>{item.score}</tspan>
          </text>
        );
      })}
    </svg>
  );
}
