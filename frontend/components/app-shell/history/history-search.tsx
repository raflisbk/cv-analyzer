"use client";

import type { KeyboardEvent } from "react";
import { claimEscape } from "./claim-escape";
import { useT } from "@/components/i18n/i18n-provider";
import { CloseIcon, SearchIcon } from "./history-icons";
import { SEARCH_MAX } from "./use-history-search";
import styles from "../drawer.module.css";

interface HistorySearchProps {
  query: string;
  setQuery: (value: string) => void;
  clear: () => void;
}

export default function HistorySearch({
  query,
  setQuery,
  clear,
}: HistorySearchProps) {
  const { t } = useT();

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Escape" || !query) {
      return;
    }
    claimEscape(event);
    clear();
  }

  return (
    <label className={styles.search}>
      <SearchIcon />
      <input
        type="search"
        value={query}
        maxLength={SEARCH_MAX}
        placeholder={t("app.history.search")}
        aria-label={t("app.history.search")}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={onKeyDown}
      />
      {query ? (
        <button
          type="button"
          className={styles.iconButton}
          aria-label={t("app.history.clearSearch")}
          onClick={clear}
        >
          <CloseIcon />
        </button>
      ) : null}
    </label>
  );
}
