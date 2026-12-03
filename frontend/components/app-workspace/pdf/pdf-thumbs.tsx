import { Page } from "react-pdf";
import { useT } from "@/components/i18n/i18n-provider";
import styles from "./pdf-view.module.css";

export function PdfThumbs({
  total,
  current,
  onSelect,
}: {
  total: number;
  current: number;
  onSelect: (page: number) => void;
}) {
  const { t } = useT();
  const pages = Array.from({ length: total }, (_, index) => index + 1);
  return (
    <nav className={styles.thumbs} aria-label={t("appWorkspace.pdf.pages")}>
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          className={styles.thumb}
          aria-label={t("appWorkspace.pdf.page", { page })}
          aria-current={page === current ? "page" : undefined}
          onClick={() => onSelect(page)}
        >
          <Page
            pageNumber={page}
            width={64}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            loading=""
          />
        </button>
      ))}
    </nav>
  );
}
