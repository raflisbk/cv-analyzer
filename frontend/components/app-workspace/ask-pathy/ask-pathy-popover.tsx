"use client";

import { useEffect, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/components/i18n/i18n-provider";
import { useAskPathyInlineEdit } from "@/hooks/use-ask-pathy-inline-edit";
import { useInlineEditDismiss } from "@/hooks/use-inline-edit-dismiss";
import { placePopover } from "./placement";
import { AskPathyHeader } from "./ask-pathy-header";
import { AskPathyStepView } from "./ask-pathy-step-view";
import styles from "./ask-pathy.module.css";
import body from "./ask-pathy-body.module.css";

export interface AskPathyTarget {
  text: string;
  rect: DOMRect;
}

interface Props {
  jobId: string;
  source: string;
  target: AskPathyTarget;
  onApply: (text: string) => boolean;
  onClose: () => void;
  returnFocus?: () => void;
}

export function AskPathyPopover({
  jobId,
  source,
  target,
  onApply,
  onClose,
  returnFocus,
}: Props) {
  const { t } = useT();
  const ref = useInlineEditDismiss<HTMLDivElement>(onClose, returnFocus);
  const flow = useAskPathyInlineEdit({
    jobId,
    text: target.text,
    source,
    onApply,
    onClose,
  });
  useEffect(() => {
    const node = ref.current;
    const field = node?.querySelector<HTMLElement>("[data-autofocus]");
    (field ?? node?.querySelector<HTMLElement>("button") ?? node)?.focus();
  }, [flow.step, ref]);
  const place = placePopover(target.rect, {
    width: window.innerWidth,
    height: window.innerHeight,
  });
  const style = {
    left: place.left,
    top: place.top,
    bottom: place.bottom,
    "--tail-x": `${place.tailX}px`,
  } as CSSProperties;
  return createPortal(
    <div
      ref={ref}
      className={styles.popover}
      role="dialog"
      aria-label={t("appWorkspace.inline.dialog")}
      data-ask-pathy=""
      data-side={place.side}
      tabIndex={-1}
      style={style}
    >
      <div className={styles.body} style={{ maxHeight: place.maxHeight }}>
        <AskPathyHeader step={flow.step} />
        <AskPathyStepView flow={flow} text={target.text} onClose={onClose} />
        {flow.error && (
          <p className={body.error} role="alert">
            {flow.error}
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}
