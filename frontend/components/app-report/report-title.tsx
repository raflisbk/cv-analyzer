import { splitHighlight } from "@/lib/app-report/highlight";
import type { ReportSectionTitle } from "@/lib/app-report/titles";
import styles from "./report-layout.module.css";

export function ReportTitle({
  title,
  id,
}: {
  title: ReportSectionTitle;
  id: string;
}) {
  const [before, after] = splitHighlight(title.template);
  return (
    <div>
      <h2 id={id}>
        {before}
        {after !== undefined && (
          <>
            <mark className={styles.hl}>{title.highlight}</mark>
            {after}
          </>
        )}
        <span className={styles.dot} aria-hidden="true">
          .
        </span>
      </h2>
      <p>{title.sub}</p>
    </div>
  );
}
