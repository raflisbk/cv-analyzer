"use client";

import { createPortal } from "react-dom";
import type { KeyboardEvent, RefObject } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { startsGroup, type CvMenuAction } from "@/lib/app-cvs/menu-actions";
import CvMenuIcon from "./cv-menu-icon";
import styles from "./cv-menu.module.css";

export default function CvMenuPopover({
  menu,
  anchor,
  fileName,
  actions,
  pendingAction,
  onKeyDown,
  onSelect,
}: {
  menu: RefObject<HTMLDivElement | null>;
  anchor: HTMLElement | null;
  fileName: string;
  actions: CvMenuAction[];
  pendingAction: CvMenuAction | null;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  onSelect: (action: CvMenuAction) => void;
}) {
  const { t } = useT();
  const root = anchor?.closest(".app-root") ?? document.body;
  return createPortal(
    <div
      ref={menu}
      className={styles.menu}
      role="menu"
      aria-label={t("app.cvs.menuFor", { file: fileName })}
      onKeyDown={onKeyDown}
    >
      {actions.map((action, index) => (
        <div key={action} role="none" className={styles.slot}>
          {startsGroup(actions, index) && (
            <hr className={styles.divider} role="separator" />
          )}
          <button
            type="button"
            role="menuitem"
            className={`${styles.item} ${action === "delete" ? styles.danger : ""}`}
            disabled={pendingAction === action}
            aria-busy={pendingAction === action || undefined}
            onClick={() => onSelect(action)}
          >
            {pendingAction === action ? (
              <span className={styles.spin} aria-hidden="true" />
            ) : (
              <CvMenuIcon name={action} />
            )}
            {pendingAction === action
              ? t("app.cvs.generating")
              : t(`app.cvs.${action}`)}
          </button>
        </div>
      ))}
    </div>,
    root,
  );
}
