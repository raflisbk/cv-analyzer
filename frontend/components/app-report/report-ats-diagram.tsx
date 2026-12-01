import { useT } from "@/components/i18n/i18n-provider";
import styles from "./report-charts.module.css";

export function ReportAtsDiagram() {
  const { t } = useT();
  return (
    <svg
      className={styles.diagram}
      viewBox="0 0 200 130"
      role="img"
      aria-label={t("appReport.ats.diagram")}
    >
      <rect
        className={styles.diagramPage}
        x="6"
        y="6"
        width="88"
        height="118"
        rx="10"
      />
      <rect
        className={styles.diagramPage}
        x="106"
        y="6"
        width="88"
        height="118"
        rx="10"
      />
      <path
        className={styles.diagramLine}
        d="M20 28h60M20 45h55M120 28h60M120 45h55"
      />
      <path className={styles.diagramFlow} d="M80 88C80 118 120 118 120 88" />
      <text className={styles.diagramText} x="73" y="84">
        1
      </text>
      <text className={styles.diagramText} x="150" y="84">
        3
      </text>
    </svg>
  );
}
