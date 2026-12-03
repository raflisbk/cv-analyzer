"use client";

import { useState } from "react";
import { Document, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";
import { useT } from "@/components/i18n/i18n-provider";
import { useInlineEdit } from "@/hooks/use-inline-edit";
import { useAppWorkspacePdfView } from "@/hooks/use-app-workspace-pdf-view";
import type { PdfViewerData } from "./pdf-viewer";
import { PdfThumbs } from "./pdf-thumbs";
import { PdfControls } from "./pdf-controls";
import { PdfPageLayer } from "./pdf-page-layer";
import { PdfAskPathy } from "./pdf-ask-pathy";
import styles from "./pdf-view.module.css";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

export default function PdfViewerInner(props: PdfViewerData & { url: string }) {
  const { url, jobId, source = "", anchors = [], suggestions = [] } = props;
  const { t } = useT();
  const [failed, setFailed] = useState(false);
  const view = useAppWorkspacePdfView();
  const inline = useInlineEdit(jobId, view.stageRef);
  if (failed) {
    return (
      <p className={styles.message} role="alert">
        {t("appWorkspace.pdf.loadFailed")}
      </p>
    );
  }
  return (
    <>
      <Document
        className={styles.document}
        file={url}
        onLoadSuccess={({ numPages }) => view.setTotal(numPages)}
        onLoadError={() => setFailed(true)}
        loading={
          <p className={styles.message}>
            {t("appWorkspace.pdf.loadingDocument")}
          </p>
        }
        error={null}
      >
        <PdfThumbs
          total={view.total}
          current={view.page}
          onSelect={view.goTo}
        />
        <div className={styles.stageFrame}>
          <div
            ref={view.attach}
            className={styles.stage}
            tabIndex={-1}
            onMouseUp={inline.handleSelectionChange}
          >
            <PdfPageLayer
              page={view.page}
              width={view.width}
              scale={view.scale}
              pageHeight={view.pageHeight}
              anchors={anchors}
              suggestions={suggestions}
              onPageSize={view.setPageSize}
            />
          </div>
          <PdfControls
            zoom={view.zoom}
            page={view.page}
            total={view.total}
            onZoom={view.zoomBy}
            onFit={view.fit}
            onPage={view.turn}
            panelOpen={props.panelOpen}
            onTogglePanel={props.onTogglePanel}
          />
        </div>
      </Document>
      <PdfAskPathy
        jobId={jobId}
        source={source}
        inline={inline}
        returnFocus={() => view.stageRef.current?.focus()}
      />
    </>
  );
}
