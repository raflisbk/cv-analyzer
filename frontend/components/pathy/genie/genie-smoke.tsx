"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { GENIE_CLOSE_MS } from "@/hooks/use-pathy-genie";
import styles from "./genie-smoke.module.css";

const OPEN_SMOKE_MS = 1700;

const PUFFS = [
  { size: 92, rise: 0.08, drift: -8 },
  { size: 80, rise: 0.2, drift: 16 },
  { size: 86, rise: 0.32, drift: -18 },
  { size: 72, rise: 0.46, drift: 12 },
  { size: 62, rise: 0.6, drift: -14 },
  { size: 52, rise: 0.74, drift: 16 },
  { size: 44, rise: 0.86, drift: -8 },
  { size: 36, rise: 0.96, drift: 6 },
];

export default function GenieSmoke({ phase }: { phase: "open" | "closing" }) {
  const [done, setDone] = useState(false);
  const lifetime = phase === "open" ? OPEN_SMOKE_MS : GENIE_CLOSE_MS;
  useEffect(() => {
    const timer = window.setTimeout(() => setDone(true), lifetime);
    return () => window.clearTimeout(timer);
  }, [lifetime]);
  if (done) {
    return null;
  }
  return (
    <span className={styles.smoke} data-phase={phase} aria-hidden="true">
      {phase === "open" && <span className={styles.ghost}>?</span>}
      {PUFFS.map((puff, index) => (
        <span
          key={index}
          className={styles.puff}
          data-tone={index % 2 ? "grey" : "warm"}
          style={
            {
              "--i": index,
              "--size": puff.size,
              "--rise": puff.rise,
              "--drift": puff.drift,
            } as CSSProperties
          }
        />
      ))}
      <span className={styles.wisp} />
    </span>
  );
}
