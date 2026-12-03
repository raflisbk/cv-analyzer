import { useT } from "@/components/i18n/i18n-provider";
import styles from "./pdf-view.module.css";

export function PdfViewerSkeleton() {
  const { t } = useT();
  return (
    <div className={styles.skeleton} aria-busy="true" aria-live="polite">
      <div className="animate-pulse" />
      <p className={styles.message}>{t("appWorkspace.pdf.loadingDocument")}</p>
    </div>
  );
}
