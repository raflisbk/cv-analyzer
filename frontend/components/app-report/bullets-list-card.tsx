"use client";

import { useRef, useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import { NavPill } from "@/components/app-ui/nav-pill";
import { Pill } from "@/components/app-ui/pill";
import { Tag } from "@/components/app-ui/tag";
import { useAppReportScrollAssist } from "@/hooks/use-app-report-scroll-assist";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { reportBulletTags } from "@/lib/app-report/copy";
import { ReportCardHead } from "./report-card-head";
import rows from "./report-rows.module.css";
import lists from "./report-lists.module.css";

const FILTERS = ["all", "weak", "fair", "strong"] as const;
type Filter = (typeof FILTERS)[number];
const STRENGTH_TAG = { weak: "red", fair: "white", strong: "punk" } as const;

export function BulletsListCard({
  bullets,
  fixHref,
}: {
  bullets: ReportDetail["bullets"];
  fixHref: string;
}) {
  const { t } = useT();
  const [filter, setFilter] = useState<Filter>("all");
  const ref = useRef<HTMLDivElement>(null);
  const { hasMore, scrollMore } = useAppReportScrollAssist(ref, filter);
  const shown = bullets.filter(
    (item) => filter === "all" || item.strength === filter,
  );
  return (
    <Card
      tone="white"
      span={8}
      className={rows.fillFoot}
      id="report-bullets-list"
      aria-label={t("appReport.bullets.label")}
    >
      <ReportCardHead
        title={t("appReport.bullets.title", { count: bullets.length })}
        helpKey="bullets"
      >
        <NavPill
          size="sm"
          label={t("appReport.bullets.filter")}
          active={filter}
          onSelect={(id) => setFilter(id as Filter)}
          items={FILTERS.map((kind) => ({
            id: kind,
            label: `${t(`appReport.bullets.${kind}`)} ${
              kind === "all"
                ? bullets.length
                : bullets.filter((item) => item.strength === kind).length
            }`,
          }))}
        />
      </ReportCardHead>
      <div className={`${rows.rows} ${rows.scroll}`} ref={ref}>
        {!shown.length && (
          <p className={rows.empty}>{t("appReport.bullets.none")}</p>
        )}
        {shown.map((bullet) => (
          <div className={rows.row} key={bullet.text}>
            <span className={rows.name}>
              {bullet.text}
              <small>{bullet.source}</small>
              <span className={lists.tags}>
                {reportBulletTags(t, bullet).map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
              </span>
            </span>
            <span className={`${rows.actions} ${rows.nowrap}`}>
              <Tag variant={STRENGTH_TAG[bullet.strength]}>
                {t(`appReport.bullets.${bullet.strength}`)}
              </Tag>
              {bullet.strength !== "strong" && (
                <Pill size="sm" href={fixHref}>
                  {t("appReport.bullets.fix")}
                </Pill>
              )}
            </span>
          </div>
        ))}
      </div>
      {hasMore && (
        <Pill size="sm" className={lists.more} onClick={scrollMore}>
          {t("appReport.bullets.more")}
        </Pill>
      )}
    </Card>
  );
}
