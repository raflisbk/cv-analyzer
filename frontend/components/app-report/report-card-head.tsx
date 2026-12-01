import type { ReactNode } from "react";
import HelpButton from "@/components/pathy/help-button";
import styles from "./report-rows.module.css";

export function ReportCardHead({
  title,
  helpKey,
  children,
}: {
  title: string;
  helpKey?: string;
  children?: ReactNode;
}) {
  return (
    <div className={styles.head}>
      <h3>{title}</h3>
      <span className={styles.headSide}>
        {children}
        {helpKey && <HelpButton helpKey={helpKey} />}
      </span>
    </div>
  );
}
