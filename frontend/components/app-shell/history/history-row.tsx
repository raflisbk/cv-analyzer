"use client";

import { useRef, useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import type { ConversationSummary } from "@/lib/app-api/conversations.types";
import { DotsIcon } from "./history-icons";
import RenameField from "./rename-field";
import RowLink, { RowIcon } from "./row-link";
import RowMenu, { MORE_ATTRIBUTE } from "./row-menu";
import styles from "./history-row.module.css";

export const COLLAPSE_MS = 300;

export interface RowActions {
  rename: (id: string, title: string) => void;
  pin: (id: string, pinned: boolean) => void;
  remove: (row: ConversationSummary) => void;
}

interface HistoryRowProps {
  item: ConversationSummary;
  active: boolean;
  term: string;
  close: () => void;
  actions: RowActions;
}

function collapseDelay() {
  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return reduced ? 0 : COLLAPSE_MS;
}

export default function HistoryRow({
  item,
  active,
  term,
  close,
  actions,
}: HistoryRowProps) {
  const { t } = useT();
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);

  const closeMenu = (restoreFocus: boolean) => {
    setMenuOpen(false);
    if (restoreFocus) moreRef.current?.focus();
  };
  const chooseDelete = () => {
    setMenuOpen(false);
    setLeaving(true);
    setTimeout(() => actions.remove(item), collapseDelay());
  };

  return (
    <li
      className={styles.row}
      data-active={active}
      data-menu={menuOpen}
      data-leaving={leaving}
    >
      {renaming ? (
        <div className={styles.link}>
          <RowIcon item={item} />
          <RenameField
            title={item.title}
            commit={(title) => {
              setRenaming(false);
              actions.rename(item.id, title);
            }}
            cancel={() => setRenaming(false)}
          />
        </div>
      ) : (
        <RowLink
          item={item}
          active={active}
          term={term}
          tabbable={!leaving}
          close={close}
        />
      )}
      {renaming ? null : (
        <button
          ref={moreRef}
          type="button"
          className={styles.more}
          {...{ [MORE_ATTRIBUTE]: "" }}
          aria-label={t("app.history.menu")}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <DotsIcon />
        </button>
      )}
      {menuOpen ? (
        <RowMenu
          pinned={Boolean(item.pinned)}
          onClose={closeMenu}
          onRename={() => {
            setMenuOpen(false);
            setRenaming(true);
          }}
          onPin={() => {
            setMenuOpen(false);
            actions.pin(item.id, !item.pinned);
          }}
          onDelete={chooseDelete}
        />
      ) : null}
    </li>
  );
}
