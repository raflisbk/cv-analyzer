import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import styles from "./ask-pathy-body.module.css";
import shell from "./ask-pathy.module.css";

export function AskPathyNotice({
  kind,
  text,
  onClose,
}: {
  kind: "writing" | "done" | "tooLong";
  text: string;
  onClose: () => void;
}) {
  const { t } = useT();
  if (kind === "done") {
    return (
      <p className={styles.say} role="status">
        {t("appWorkspace.inline.done")}
      </p>
    );
  }
  if (kind === "writing") {
    return (
      <>
        <p className={styles.say} role="status">
          {t("appWorkspace.inline.writing")}
          <span className={shell.typing} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </p>
        <p className={styles.selected}>&ldquo;{text.slice(0, 120)}&rdquo;</p>
      </>
    );
  }
  return (
    <>
      <p className={styles.say}>{t("appWorkspace.inline.tooLong")}</p>
      <p className={styles.selected}>
        {t("appWorkspace.inline.selection", { count: text.length })}
      </p>
      <div className={styles.row}>
        <Pill variant="ink" size="sm" onClick={onClose}>
          {t("appWorkspace.inline.gotIt")}
        </Pill>
      </div>
    </>
  );
}
