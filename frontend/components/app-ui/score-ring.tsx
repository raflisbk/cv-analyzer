import styles from "./score-ring.module.css";

const RADIUS = 38;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ScoreRing({
  score,
  label,
  size = 118,
  track = "var(--ui-track)",
  text = "var(--ui-snow)",
}: {
  score: number;
  label: string;
  size?: number;
  track?: string;
  text?: string;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  return (
    <svg
      className={styles.ring}
      viewBox="0 0 92 92"
      width={size}
      height={size}
      role="img"
      aria-label={label}
    >
      <circle
        cx="46"
        cy="46"
        r={RADIUS}
        fill="none"
        stroke={track}
        strokeWidth="10"
      />
      <circle
        cx="46"
        cy="46"
        r={RADIUS}
        fill="none"
        stroke="var(--ui-punk)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${((CIRCUMFERENCE * clamped) / 100).toFixed(1)} ${CIRCUMFERENCE.toFixed(1)}`}
        transform="rotate(-90 46 46)"
      />
      <text
        className={styles.value}
        x="46"
        y="55"
        textAnchor="middle"
        fontSize="28"
        fill={text}
      >
        {score}
      </text>
    </svg>
  );
}
