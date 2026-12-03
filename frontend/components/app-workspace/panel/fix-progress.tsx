import { useT } from "@/components/i18n/i18n-provider";
import styles from "../sidebar/fix.module.css";

export function FixProgress({
  done,
  total,
  bonus,
}: {
  done: number;
  total: number;
  bonus: number;
}) {
  const { t } = useT();
  const percent = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className={styles.progress}>
      <span>
        {done}/{total}
      </span>
      <span
        className={styles.track}
        role="progressbar"
        aria-label={t("appWorkspacePanel.sidebar.fixes.progress", {
          done,
          total,
        })}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <i className={styles.fill} style={{ width: `${percent}%` }} />
      </span>
      <span>
        {t("appWorkspacePanel.sidebar.fixes.points", { points: bonus })}
      </span>
    </div>
  );
}
