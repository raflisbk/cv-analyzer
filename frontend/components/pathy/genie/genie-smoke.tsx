import styles from "./genie-smoke.module.css";

const PUFFS = [0, 1, 2, 3, 4, 5];

export default function GenieSmoke({ phase }: { phase: "open" | "closing" }) {
  return (
    <span className={styles.smoke} data-phase={phase} aria-hidden="true">
      {PUFFS.map((index) => (
        <span
          key={index}
          className={styles.puff}
          style={{ "--puff": index } as React.CSSProperties}
        />
      ))}
    </span>
  );
}
