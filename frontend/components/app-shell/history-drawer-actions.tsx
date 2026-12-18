"use client";

import Link from "next/link";
import { useT } from "@/components/i18n/i18n-provider";
import { CloseIcon } from "./history/history-icons";
import HistorySearch from "./history/history-search";
import type { useHistorySearch } from "./history/use-history-search";
import styles from "./drawer.module.css";

export default function HistoryDrawerActions({
  close,
  newChat,
  search,
  titleId,
}: {
  close: () => void;
  newChat: () => void;
  search: ReturnType<typeof useHistorySearch>;
  titleId: string;
}) {
  const { t } = useT();
  return (
    <>
      <div className={styles.drawerTop}>
        <strong id={titleId}>{t("app.history.title")}</strong>
        <button
          type="button"
          className={styles.iconButton}
          onClick={close}
          aria-label={t("app.drawer.close")}
        >
          <CloseIcon />
        </button>
      </div>
      <div className={styles.tools}>
        <HistorySearch
          query={search.query}
          setQuery={search.setQuery}
          clear={search.clear}
        />
        <Link
          className={styles.newChat}
          href="/app"
          onClick={() => {
            newChat();
            close();
          }}
        >
          {t("app.history.newChat")}
        </Link>
      </div>
    </>
  );
}
