import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import { reportSectionIds } from "@/lib/app-report/sections";
import styles from "./report-layout.module.css";

function Chevron({ back = false }: { back?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={back ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}

export function ReportPager({
  index,
  go,
}: {
  index: number;
  go: (index: number) => void;
}) {
  const { t } = useT();
  const total = reportSectionIds.length;
  const next = reportSectionIds[index + 1];
  return (
    <div className={styles.pager}>
      <span className={styles.count}>
        {t("appReport.view.pager.count", { current: index + 1, total })}
      </span>
      <Pill
        size="sm"
        round
        aria-label={t("appReport.view.pager.previous")}
        disabled={index === 0}
        onClick={() => go(index - 1)}
      >
        <Chevron back />
      </Pill>
      <Pill
        size="sm"
        variant="ink"
        disabled={!next}
        onClick={() => go(index + 1)}
      >
        {next ? t(`appReport.nav.${next}`) : t("appReport.view.pager.done")}
        <Chevron />
      </Pill>
    </div>
  );
}
