"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { NavPill } from "@/components/app-ui/nav-pill";
import { Pill } from "@/components/app-ui/pill";
import { Tag } from "@/components/app-ui/tag";
import { USE_APP_MOCKS } from "@/lib/app-api/mode";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import {
  reportRailFigures,
  type ReportRailFigure,
  type ReportSectionId,
} from "@/lib/app-report/sections";
import styles from "./report-layout.module.css";

type T = ReturnType<typeof useT>["t"];

function railValue(t: T, figure: ReportRailFigure, data: ReportDetail) {
  switch (figure.id) {
    case "sections":
      return t("appReport.view.rail.filled", {
        count: figure.count,
        total: data.sections.length,
      });
    case "bullets":
      return t("appReport.view.rail.weak", { count: figure.count });
    case "keywords":
      return t("appReport.view.rail.missing", { count: figure.count });
    default:
      return String(figure.count);
  }
}

export function ReportRail({
  data,
  jobId,
  active,
  onSelect,
  onExport,
}: {
  data: ReportDetail;
  jobId: string;
  active: ReportSectionId;
  onSelect: (id: string) => void;
  onExport: () => void;
}) {
  const { t } = useT();
  const items = reportRailFigures(data).map((figure) => ({
    id: figure.id,
    label: t(`appReport.nav.${figure.id}`),
    value: railValue(t, figure, data),
    attention: figure.attention,
  }));
  return (
    <aside className={styles.rail}>
      <div className={styles.railTitle}>
        <h1>
          {t("appReport.toolbar.title")}
          <span className={styles.dot} aria-hidden="true">
            .
          </span>
        </h1>
        <span className={styles.railMeta}>
          {[data.fileName, data.role, data.version]
            .filter((part) => part?.trim())
            .join(" · ")}
        </span>
        {USE_APP_MOCKS && (
          <Tag variant="punk">{t("appReport.toolbar.sample")}</Tag>
        )}
        <Pill
          size="sm"
          href={`/app/cvs/${encodeURIComponent(jobId)}?view=editor`}
        >
          {t("appReport.toolbar.back")}
        </Pill>
      </div>
      <NavPill
        className={styles.railNav}
        items={items}
        active={active}
        onSelect={onSelect}
        label={t("appReport.nav.label")}
        orientation="vertical"
        indicator="current"
        data-tour="report-nav"
      />
      <div className={styles.foot}>
        <span>{t("appReport.view.projection")}</span>
        <div className={styles.projection}>
          {data.score} <span aria-hidden="true">→</span> {data.projectedScore}
        </div>
        <Pill size="sm" variant="ink" onClick={onExport}>
          {t("appReport.view.exportReport")}
        </Pill>
      </div>
    </aside>
  );
}
