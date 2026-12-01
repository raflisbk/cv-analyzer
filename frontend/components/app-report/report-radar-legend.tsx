import { useT } from "@/components/i18n/i18n-provider";
import rows from "./report-rows.module.css";
import styles from "./report-charts.module.css";

export function ReportRadarLegend({
  showPrevious,
  togglePrevious,
  canCompare,
}: {
  showPrevious: boolean;
  togglePrevious: () => void;
  canCompare: boolean;
}) {
  const { t } = useT();
  return (
    <span className={rows.legend}>
      <span>
        <i className={`${rows.swatch} ${styles.swatchCurrent}`} />
        {t("appReport.radar.current")}
      </span>
      {canCompare && (
        <button
          type="button"
          className={styles.legendToggle}
          aria-pressed={showPrevious}
          onClick={togglePrevious}
        >
          <i className={`${rows.swatch} ${styles.swatchPrevious}`} />
          {t("appReport.radar.previous")}
        </button>
      )}
    </span>
  );
}
