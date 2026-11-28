"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { claimEscape } from "./claim-escape";
import { useT } from "@/components/i18n/i18n-provider";
import styles from "./history-menu.module.css";

export const TITLE_MAX = 120;

export default function RenameField({
  title,
  commit,
  cancel,
}: {
  title: string;
  commit: (title: string) => void;
  cancel: () => void;
}) {
  const { t } = useT();
  const inputRef = useRef<HTMLInputElement>(null);
  const finished = useRef(false);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  function finish(save: boolean) {
    if (finished.current) {
      return;
    }
    finished.current = true;
    const next = inputRef.current?.value.trim() ?? "";
    if (save && next && next !== title) {
      commit(next);
    } else {
      cancel();
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      finish(true);
    }
    if (event.key === "Escape") {
      claimEscape(event);
      finish(false);
    }
  }

  return (
    <div className={styles.renameBox}>
      <input
        ref={inputRef}
        className={styles.renameInput}
        defaultValue={title}
        maxLength={TITLE_MAX}
        aria-label={t("app.history.renameLabel")}
        onKeyDown={onKeyDown}
        onBlur={() => finish(true)}
      />
      <small>{t("app.history.renameHint")}</small>
    </div>
  );
}
