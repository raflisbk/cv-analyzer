import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minus,
  PanelRight,
  Plus,
} from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import { ZOOM_MAX, ZOOM_MIN } from "./pdf-view-math";
import styles from "./pdf-view.module.css";

interface Props {
  zoom: number;
  page: number;
  total: number;
  onZoom: (direction: 1 | -1) => void;
  onFit: () => void;
  onPage: (direction: 1 | -1) => void;
  panelOpen?: boolean;
  onTogglePanel?: () => void;
}

export function PdfControls(props: Props) {
  const { zoom, page, total, onZoom, onFit, onPage } = props;
  const { t } = useT();
  return (
    <div
      className={styles.controls}
      role="toolbar"
      aria-label={t("appWorkspace.pdf.controls")}
    >
      <button
        type="button"
        aria-label={t("appWorkspace.pdf.zoomOut")}
        disabled={zoom <= ZOOM_MIN}
        onClick={() => onZoom(-1)}
      >
        <Minus aria-hidden="true" />
      </button>
      <span aria-live="polite">{Math.round(zoom * 100)}%</span>
      <button
        type="button"
        aria-label={t("appWorkspace.pdf.zoomIn")}
        disabled={zoom >= ZOOM_MAX}
        onClick={() => onZoom(1)}
      >
        <Plus aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={t("appWorkspace.pdf.fit")}
        onClick={onFit}
      >
        <Maximize2 aria-hidden="true" />
      </button>
      <hr />
      <button
        type="button"
        aria-label={t("appWorkspace.pdf.previous")}
        disabled={page <= 1}
        onClick={() => onPage(-1)}
      >
        <ChevronLeft aria-hidden="true" />
      </button>
      <span aria-live="polite">
        {t("appWorkspace.pdf.pageCount", { page, total: Math.max(total, 1) })}
      </span>
      <button
        type="button"
        aria-label={t("appWorkspace.pdf.next")}
        disabled={page >= total}
        onClick={() => onPage(1)}
      >
        <ChevronRight aria-hidden="true" />
      </button>
      {props.onTogglePanel && (
        <>
          <hr />
          <button
            type="button"
            aria-label={t("appWorkspace.pdf.panel")}
            aria-pressed={Boolean(props.panelOpen)}
            onClick={props.onTogglePanel}
          >
            <PanelRight aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
