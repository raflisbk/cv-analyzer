import type { Ref } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import styles from "./genie.module.css";

export default function GenieButton({
  innerRef,
  toggle,
}: {
  innerRef: Ref<HTMLButtonElement>;
  toggle: () => void;
}) {
  const { t } = useT();
  return (
    <button
      ref={innerRef}
      className={styles.button}
      type="button"
      aria-label={t("pathy.genie.button")}
      aria-haspopup="dialog"
      data-genie-button
      onClick={toggle}
    >
      ?
    </button>
  );
}
