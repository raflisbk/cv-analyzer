"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { claimEscape } from "./claim-escape";
import { useT } from "@/components/i18n/i18n-provider";
import { EditIcon, PinIcon, TrashIcon } from "./history-icons";
import styles from "./history-menu.module.css";

interface RowMenuProps {
  pinned: boolean;
  onRename: () => void;
  onPin: () => void;
  onDelete: () => void;
  onClose: (restoreFocus: boolean) => void;
}

export const MORE_ATTRIBUTE = "data-history-more";

export default function RowMenu({
  pinned,
  onRename,
  onPin,
  onDelete,
  onClose,
}: RowMenuProps) {
  const { t } = useT();
  const menuRef = useRef<HTMLDivElement>(null);

  const items = () =>
    Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]") ??
        [],
    );

  useEffect(() => {
    items()[0]?.focus();
    const dismiss = (event: PointerEvent) => {
      const target = event.target as Element;
      if (menuRef.current?.contains(target)) {
        return;
      }
      if (target.closest(`[${MORE_ATTRIBUTE}]`)) {
        return;
      }
      onClose(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [onClose]);

  function move(event: KeyboardEvent, step: number) {
    event.preventDefault();
    const list = items();
    const current = list.indexOf(document.activeElement as HTMLButtonElement);
    list[(current + step + list.length) % list.length]?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      move(event, 1);
    } else if (event.key === "ArrowUp") {
      move(event, -1);
    } else if (event.key === "Home") {
      items()[0]?.focus();
    } else if (event.key === "End") {
      items().at(-1)?.focus();
    } else if (event.key === "Escape") {
      claimEscape(event);
      onClose(true);
    } else if (event.key === "Tab") {
      onClose(false);
    }
  }

  return (
    <div
      ref={menuRef}
      className={styles.menu}
      role="menu"
      aria-label={t("app.history.menu")}
      onKeyDown={onKeyDown}
    >
      <button type="button" role="menuitem" onClick={onRename}>
        <EditIcon />
        {t("app.history.rename")}
      </button>
      <button type="button" role="menuitem" onClick={onPin}>
        <PinIcon />
        {pinned ? t("app.history.unpin") : t("app.history.pin")}
      </button>
      <button
        type="button"
        role="menuitem"
        className={styles.danger}
        onClick={onDelete}
      >
        <TrashIcon />
        {t("app.history.delete")}
      </button>
    </div>
  );
}
