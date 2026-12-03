import type { ReactNode } from "react";
import { Card } from "@/components/app-ui/card";
import { ScoreRing } from "@/components/app-ui/score-ring";
import { Tag } from "@/components/app-ui/tag";
import styles from "./pane.module.css";

export function InkSummary({
  score,
  ringLabel,
  size = 84,
  tag,
  lines,
  children,
}: {
  score: number;
  ringLabel: string;
  size?: number;
  tag: string;
  lines: string[];
  children?: ReactNode;
}) {
  return (
    <Card tone="ink" className={styles.ink}>
      <div className={styles.hdr}>
        <ScoreRing score={score} label={ringLabel} size={size} />
        <div className={styles.hdrText}>
          <Tag variant="white">{tag}</Tag>
          {lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
      {children}
    </Card>
  );
}
