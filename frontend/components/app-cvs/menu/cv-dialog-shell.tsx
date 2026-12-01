"use client";

import { createPortal } from "react-dom";
import { useCallback, useRef, type ReactNode } from "react";
import { useAppShellFocusTrap } from "@/hooks/use-app-shell-focus-trap";
import styles from "./cv-dialog.module.css";

export default function CvDialogShell({
  role,
  titleId,
  describedBy,
  onClose,
  as: Tag = "div",
  onSubmit,
  children,
}: {
  role: "dialog" | "alertdialog";
  titleId: string;
  describedBy?: string;
  onClose: () => void;
  as?: "div" | "form";
  onSubmit?: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const close = useCallback(() => onClose(), [onClose]);
  useAppShellFocusTrap(true, ref, close);
  const root = document.querySelector(".app-root") ?? document.body;
  return createPortal(
    <div
      className={styles.scrim}
      onMouseDown={(event) => event.target === event.currentTarget && close()}
    >
      <Tag
        ref={ref as never}
        className={styles.dialog}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={describedBy}
        onSubmit={(event: React.FormEvent) => {
          event.preventDefault();
          onSubmit?.();
        }}
      >
        {children}
      </Tag>
    </div>,
    root,
  );
}
