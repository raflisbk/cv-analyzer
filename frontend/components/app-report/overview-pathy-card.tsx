import Image from "next/image";
import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { Pill } from "@/components/app-ui/pill";
import type { ReportSectionId } from "@/lib/app-report/sections";
import rows from "./report-rows.module.css";
import styles from "./report-overview.module.css";

export function OverviewPathyCard({
  go,
  editorHref,
}: {
  go: (id: ReportSectionId) => void;
  editorHref: string;
}) {
  const { t } = useT();
  return (
    <Card tone="white" span={7}>
      <div className={styles.pathy}>
        <Image src="/pathy/idea.webp" alt="" width={84} height={97} />
        <p className={styles.bubble}>{t("appReport.hero.bubble")}</p>
      </div>
      <div className={rows.actions}>
        <Pill size="sm" onClick={() => go("ats")}>
          {t("appReport.view.overview.quickAts")}
        </Pill>
        <Pill size="sm" href={`${editorHref}&tab=fixes&section=Skills`}>
          {t("appReport.hero.skillsAction")}
        </Pill>
        <Pill size="sm" onClick={() => go("keywords")}>
          {t("appReport.view.overview.quickKeywords")}
        </Pill>
      </div>
    </Card>
  );
}
