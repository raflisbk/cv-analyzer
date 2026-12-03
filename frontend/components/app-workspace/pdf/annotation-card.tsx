"use client";

import { useEffect } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { useInlineEditDismiss } from "@/hooks/use-inline-edit-dismiss";
import { AnnotationCardActions } from "./annotation-card-actions";
import styles from "./annotation.module.css";

export interface AnnotationCardPlacement {
  top?: number;
  bottom?: number;
}

export function AnnotationCard({
  current,
  suggestion,
  placement,
  apply,
  dismiss,
  close,
  returnFocus,
}: {
  current: string;
  suggestion: string;
  placement: AnnotationCardPlacement;
  apply: () => void;
  dismiss: () => void;
  close: () => void;
  returnFocus: () => void;
}) {
  const { t } = useT();
  const ref = useInlineEditDismiss<HTMLDivElement>(close, returnFocus);
  useEffect(() => {
    ref.current?.querySelector("button")?.focus();
  }, [ref]);
  return (
    <div
      ref={ref}
      className={styles.card}
      role="dialog"
      aria-label={t("appWorkspace.pdf.suggestion", {
        text: suggestion.slice(0, 60),
      })}
      style={placement}
    >
      <b>{t("appWorkspace.pdf.current")}</b>
      <p>{current}</p>
      <p className={styles.suggestion}>
        {t("appWorkspace.pdf.suggested", { text: suggestion })}
      </p>
      <AnnotationCardActions apply={apply} dismiss={dismiss} />
    </div>
  );
}
