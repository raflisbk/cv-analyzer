"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { Card } from "@/components/app-ui/card";
import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import { ReportCardHead } from "./report-card-head";
import { ReportRadar } from "./report-radar";
import { ReportRadarLegend } from "./report-radar-legend";
import rows from "./report-rows.module.css";

export function ScoresRadarCard({ data }: { data: ReportDetail }) {
  const { t } = useT();
  const [showPrevious, setShowPrevious] = useState(true);
  const canCompare = data.versions.length > 1 && data.dimensions.length === 4;
  return (
    <Card
      tone="ink"
      span={5}
      className={rows.fill}
      aria-label={t("appReport.view.scores.shape")}
    >
      <ReportCardHead title={t("appReport.view.scores.shape")} helpKey="radar">
        <ReportRadarLegend
          showPrevious={showPrevious}
          togglePrevious={() => setShowPrevious(!showPrevious)}
          canCompare={canCompare}
        />
      </ReportCardHead>
      <ReportRadar
        dimensions={data.dimensions}
        showPrevious={canCompare && showPrevious}
      />
    </Card>
  );
}
