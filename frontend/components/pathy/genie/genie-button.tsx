import { useT } from "@/components/i18n/i18n-provider";
import styles from "./genie.module.css";

export default function GenieButton({
  open,
  toggle,
}: {
  open: boolean;
  toggle: () => void;
}) {
  const { t } = useT();
  return (
    <button
      className={styles.button}
      type="button"
      aria-label={t("pathy.genie.button")}
      aria-expanded={open}
      data-genie-button
      onClick={toggle}
    >
      ?
    </button>
  );
}
