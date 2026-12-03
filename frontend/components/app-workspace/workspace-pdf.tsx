"use client";

import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { useT } from "@/components/i18n/i18n-provider";
import { useAppWorkspacePdfUrl } from "@/hooks/use-app-workspace-pdf-url";
import { getWorkspaceHydration } from "@/lib/app-api/workspace";
import { PdfViewerSkeleton } from "./pdf/pdf-viewer-skeleton";
import styles from "./pdf/pdf-view.module.css";

const PdfViewer = dynamic(
  () =>
    import("@/components/app-workspace/pdf/pdf-viewer").then(
      (module) => module.PdfViewer,
    ),
  { ssr: false },
);

export function WorkspacePdf({
  jobId,
  file,
  panelOpen,
  onTogglePanel,
}: {
  jobId: string;
  file: Blob | null;
  panelOpen?: boolean;
  onTogglePanel?: () => void;
}) {
  const { t } = useT();
  const url = useAppWorkspacePdfUrl(file);
  const hydration = useQuery({
    queryKey: ["app-workspace", jobId],
    queryFn: () => getWorkspaceHydration(jobId),
  }).data;
  return (
    <section className={styles.view} aria-label={t("appWorkspace.pdf.label")}>
      {url ? (
        <PdfViewer
          url={url}
          jobId={jobId}
          source={hydration?.document.source_text ?? ""}
          anchors={hydration?.suggestion_anchors ?? []}
          suggestions={hydration?.analysis.suggestions ?? []}
          panelOpen={panelOpen}
          onTogglePanel={onTogglePanel}
        />
      ) : (
        <PdfViewerSkeleton />
      )}
    </section>
  );
}
