import type { ReactNode } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import styles from "./pane.module.css";

export type StatusTone = "ok" | "warn" | "bad";

export function StatusRow({
  tone = "ok",
  end,
  children,
}: {
  tone?: StatusTone;
  end?: ReactNode;
  children: ReactNode;
}) {
  const Icon = tone === "ok" ? CircleCheck : CircleAlert;
  return (
    <div className={styles.row} data-tone={tone}>
      <Icon aria-hidden="true" strokeWidth={2.2} />
      <span>{children}</span>
      {end && <span className={styles.end}>{end}</span>}
    </div>
  );
}
