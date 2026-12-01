import { PanelRight } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import HelpButton from "@/components/pathy/help-button";
import tb from "./toolbar.module.css";

export const ZOOM_LEVELS = [80, 100, 120];

export function ToolbarEnd({
  words,
  zoom,
  setZoom,
  panelOpen,
  togglePanel,
}: {
  words: number;
  zoom: number;
  setZoom: (zoom: number) => void;
  panelOpen: boolean;
  togglePanel: () => void;
}) {
  const { t } = useT();
  return (
    <>
      <span className={tb.hint}>{t("appWorkspace.toolbar.hint")}</span>
      <HelpButton helpKey="editor" />
      <span className={tb.spacer} />
      <span className={tb.words} aria-live="polite">
        {t("appWorkspace.toolbar.words", { count: words })}
      </span>
      <select
        className={tb.select}
        aria-label={t("appWorkspace.toolbar.zoom")}
        value={zoom}
        onChange={(event) => setZoom(Number(event.target.value))}
      >
        {ZOOM_LEVELS.map((level) => (
          <option key={level} value={level}>
            {level}%
          </option>
        ))}
      </select>
      <button
        type="button"
        className={tb.panelButton}
        aria-pressed={panelOpen}
        title={t("appWorkspace.toolbar.panelToggle")}
        onClick={togglePanel}
      >
        <PanelRight size={16} strokeWidth={2.4} aria-hidden="true" />
        {t("appWorkspace.toolbar.panel")}
      </button>
    </>
  );
}
