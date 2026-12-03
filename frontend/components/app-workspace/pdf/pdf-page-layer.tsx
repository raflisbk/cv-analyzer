"use client";

import { Page } from "react-pdf";
import { useT } from "@/components/i18n/i18n-provider";
import type { SuggestionAnchorRecord } from "@/lib/workspace";
import type { SuggestionCard } from "@/lib/types";
import { AnnotationOverlay } from "./annotation-overlay";
import { InlineEditPatches } from "./inline-edit-patches";
import styles from "./pdf-view.module.css";

interface Props {
  page: number;
  width: number;
  scale: number;
  pageHeight: number;
  anchors: SuggestionAnchorRecord[];
  suggestions: SuggestionCard[];
  onPageSize: (size: { width: number; height: number }) => void;
}

export function PdfPageLayer(props: Props) {
  const { page, width, scale, pageHeight, anchors, suggestions, onPageSize } =
    props;
  const { t } = useT();
  if (width <= 0) {
    return null;
  }
  const skeleton = (
    <div
      className="animate-pulse"
      style={{ width, height: Math.round(width * 1.414) }}
      aria-label={t("appWorkspace.pdf.loadingPage")}
    />
  );
  return (
    <div className={styles.pageWrap} style={{ width }}>
      <Page
        pageNumber={page}
        width={width}
        renderTextLayer
        renderAnnotationLayer={false}
        loading={skeleton}
        onLoadSuccess={(loaded) =>
          onPageSize({
            width: loaded.originalWidth,
            height: loaded.originalHeight,
          })
        }
      />
      <AnnotationOverlay
        anchors={anchors}
        pageIndex={page - 1}
        pageHeight={pageHeight}
        scale={scale}
        suggestions={suggestions}
      />
      <InlineEditPatches />
    </div>
  );
}
