"use client";

import { useState } from "react";
import ExportDialog from "@/components/app-export/export-dialog";
import { useAppReportDetail } from "@/hooks/use-app-report-detail";
import { useAppReportSection } from "@/hooks/use-app-report-section";
import { reportSectionIndex } from "@/lib/app-report/sections";
import type { ReportGrammarAction } from "./report-section-props";
import { ReportLoadState } from "./report-load-state";
import { ReportRail } from "./report-rail";
import { ReportStage } from "./report-stage";
import styles from "./report-layout.module.css";

export default function FullReportView({
  jobId,
  onGrammar,
}: {
  jobId: string;
  onGrammar?: ReportGrammarAction;
}) {
  const { data, isPending, isError, refetch } = useAppReportDetail(jobId);
  const [exportOpen, setExportOpen] = useState(false);
  const section = useAppReportSection(!exportOpen);
  const editorHref = `/app/cvs/${encodeURIComponent(jobId)}?view=editor`;
  if (isPending) {
    return <ReportLoadState kind="loading" />;
  }
  if (isError) {
    return <ReportLoadState kind="error" retry={() => refetch()} />;
  }
  if (!data || !data.dimensions.length) {
    return <ReportLoadState kind="empty" />;
  }
  const openExport = () => setExportOpen(true);
  return (
    <div className={styles.report} data-job-id={jobId}>
      <ReportRail
        data={data}
        jobId={jobId}
        active={section.id}
        onSelect={(id) => section.go(reportSectionIndex(id))}
        onExport={openExport}
      />
      <ReportStage
        data={data}
        jobId={jobId}
        index={section.index}
        goIndex={section.go}
        fixHref={`${editorHref}&tab=fixes`}
        editorHref={editorHref}
        onExport={openExport}
        onGrammar={onGrammar}
      />
      <ExportDialog
        jobId={jobId}
        open={exportOpen}
        onClose={() => setExportOpen(false)}
      />
    </div>
  );
}
