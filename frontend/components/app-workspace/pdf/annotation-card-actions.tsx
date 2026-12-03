"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import styles from "./annotation.module.css";

export function AnnotationCardActions({
  apply,
  dismiss,
}: {
  apply: () => void;
  dismiss: () => void;
}) {
  const { t } = useT();
  return (
    <div className={styles.actions}>
      <Pill variant="punk" size="sm" onClick={apply}>
        {t("appWorkspace.pdf.apply")}
      </Pill>
      <Pill size="sm" onClick={dismiss}>
        {t("appWorkspace.pdf.dismiss")}
      </Pill>
    </div>
  );
}
