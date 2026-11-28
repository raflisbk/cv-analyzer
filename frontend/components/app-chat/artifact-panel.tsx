"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import { useAppShellFocusTrap } from "@/hooks/use-app-shell-focus-trap";
import ArtifactPanelBody from "./artifact-panel-body";
import { useNarrowViewport } from "./use-narrow-viewport";
import styles from "./artifact.module.css";

function overDock(node: ReactNode, sheet: boolean): ReactNode {
  const root = document.querySelector(".app-root");
  return sheet && root ? createPortal(node, root) : node;
}

export default function ArtifactPanel({
  jobId,
  open,
  close,
}: {
  jobId: string;
  open: boolean;
  close: () => void;
}) {
  const { t } = useT();
  const ref = useRef<HTMLElement>(null);
  const sheet = useNarrowViewport();
  const [seen, setSeen] = useState(open);
  useEffect(() => {
    if (open) {
      setSeen(true);
    }
  }, [open]);
  useAppShellFocusTrap(sheet && open, ref, close);
  return overDock(
    <>
      {sheet && (
        <div
          className={styles.backdrop}
          data-open={open}
          onClick={close}
          aria-hidden="true"
        />
      )}
      <aside
        ref={ref}
        className={styles.panel}
        data-sheet={sheet}
        data-open={open}
        inert={!open}
        role={sheet ? "dialog" : undefined}
        aria-modal={sheet && open ? true : undefined}
        aria-label={t("app.chat.panelLabel")}
      >
        <header>
          <h3>{t("app.chat.artifactTitle")}</h3>
          <button
            type="button"
            className={styles.close}
            aria-label={t("app.chat.panelClose")}
            onClick={close}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        {seen && <ArtifactPanelBody jobId={jobId} />}
      </aside>
    </>,
    sheet,
  );
}
