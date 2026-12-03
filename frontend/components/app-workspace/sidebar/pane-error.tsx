import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import styles from "./pane.module.css";

export function PaneError({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  const { t } = useT();
  return (
    <div className={styles.box} role="alert">
      <p>{message}</p>
      {retry && (
        <div className={styles.actions}>
          <Pill size="sm" onClick={retry}>
            {t("appWorkspacePanel.retry")}
          </Pill>
        </div>
      )}
    </div>
  );
}
