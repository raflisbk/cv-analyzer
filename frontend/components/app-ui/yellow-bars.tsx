import styles from "./yellow-bars.module.css";

export interface YellowBar {
  label: string;
  value: number;
}

export function YellowBars({
  bars,
  strongAt = 80,
}: {
  bars: YellowBar[];
  strongAt?: number;
}) {
  return (
    <div className={styles.bars}>
      {bars.map((bar) => (
        <div className={styles.row} key={bar.label}>
          <span>{bar.label}</span>
          <span className={styles.track} aria-hidden="true">
            <i
              className={`${styles.fill} ${bar.value >= strongAt ? styles.strong : ""}`}
              style={{ width: `${Math.max(0, Math.min(100, bar.value))}%` }}
            />
          </span>
          <span className={styles.value}>{bar.value}</span>
        </div>
      ))}
    </div>
  );
}
