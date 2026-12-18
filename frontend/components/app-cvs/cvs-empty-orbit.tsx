import { useId } from "react";
import styles from "./cvs-empty-orbit.module.css";

const sparkles = [
  { x: 38, y: 128, r: 24, tone: styles.sparkleSun, compact: false },
  { x: 438, y: 86, r: 16, tone: styles.sparkleRed, compact: false },
  { x: 450, y: 330, r: 13, tone: styles.sparkleSnow, compact: true },
  { x: 86, y: 362, r: 10, tone: styles.sparkleSnow, compact: true },
  { x: 330, y: 26, r: 9, tone: styles.sparkleSun, compact: true },
];

function sparklePath(x: number, y: number, r: number): string {
  return `M${x},${y - r} Q${x},${y} ${x + r},${y} Q${x},${y} ${x},${y + r} Q${x},${y} ${x - r},${y} Q${x},${y} ${x},${y - r}Z`;
}

export default function CvsEmptyOrbit() {
  const id = useId();
  const haloId = `${id}-halo`;
  const floorId = `${id}-floor`;
  return (
    <svg className={styles.orbit} viewBox="0 0 480 480" aria-hidden="true">
      <defs>
        <radialGradient id={haloId}>
          <stop offset="0" className={styles.haloCore} />
          <stop offset="0.62" className={styles.haloMid} />
          <stop offset="1" className={styles.haloEdge} />
        </radialGradient>
        <filter id={floorId} x="-20%" y="-100%" width="140%" height="300%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <circle cx="240" cy="240" r="212" fill={`url(#${haloId})`} />
      <circle className={styles.outerRing} cx="240" cy="240" r="236" />
      <g className={styles.compactHidden}>
        <circle className={styles.dottedRing} cx="240" cy="240" r="176" />
        <circle className={styles.ringDot} cx="35.6" cy="122" r="7" />
        <circle className={styles.ringDot} cx="444.4" cy="358" r="7" />
      </g>
      {sparkles.map(({ x, y, r, tone, compact }) => (
        <path
          key={`${x}-${y}`}
          className={compact ? `${tone} ${styles.compactHidden}` : tone}
          d={sparklePath(x, y, r)}
        />
      ))}
      <ellipse
        className={styles.floor}
        cx="240"
        cy="375"
        rx="140"
        ry="17"
        filter={`url(#${floorId})`}
      />
    </svg>
  );
}
