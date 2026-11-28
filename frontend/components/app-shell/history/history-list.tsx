"use client";

import { useT } from "@/components/i18n/i18n-provider";
import type { useAppShellHistoryDrawer } from "@/hooks/use-app-shell-history-drawer";
import HistoryGroup from "./history-group";
import type { RowActions } from "./history-row";
import {
  EmptyHistory,
  LoadFailed,
  LoadingRows,
  NoMatches,
} from "./history-states";
import styles from "../drawer.module.css";

interface HistoryListProps {
  state: ReturnType<typeof useAppShellHistoryDrawer>;
  activeId: string | null;
  close: () => void;
  newChat: () => void;
  actions: RowActions;
}

export default function HistoryList({
  state,
  activeId,
  close,
  newChat,
  actions,
}: HistoryListProps) {
  const { t } = useT();
  const { groups, search, isLoading, isError, refetch } = state;
  const searching = Boolean(search.term);

  function content() {
    if (isError) {
      return <LoadFailed retry={() => refetch()} />;
    }
    if (isLoading) {
      return <LoadingRows />;
    }
    if (!groups.length) {
      return searching ? (
        <NoMatches />
      ) : (
        <EmptyHistory
          start={() => {
            newChat();
            close();
          }}
        />
      );
    }
    return groups.map((group) => (
      <HistoryGroup
        key={group.key}
        group={group}
        activeId={activeId}
        term={search.term}
        close={close}
        actions={actions}
      />
    ));
  }

  return (
    <nav className={styles.listRegion} aria-label={t("app.history.list")}>
      {content()}
    </nav>
  );
}
