"use client";

import { useT } from "@/components/i18n/i18n-provider";
import HistoryRow, { type RowActions } from "./history-row";
import { PinIcon } from "./history-icons";
import type { HistoryGroupData } from "./history-groups";
import styles from "../drawer.module.css";

interface HistoryGroupProps {
  group: HistoryGroupData;
  activeId: string | null;
  term: string;
  close: () => void;
  actions: RowActions;
}

export default function HistoryGroup({
  group,
  activeId,
  term,
  close,
  actions,
}: HistoryGroupProps) {
  const { t } = useT();
  const titleId = `history-group-${group.key}`;
  return (
    <section className={styles.group} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.groupTitle}>
        {group.key === "pinned" ? <PinIcon /> : null}
        {t(`app.history.${group.key}`)}
      </h2>
      <ul className={styles.groupList}>
        {group.items.map((item) => (
          <HistoryRow
            key={item.id}
            item={item}
            active={item.id === activeId}
            term={term}
            close={close}
            actions={actions}
          />
        ))}
      </ul>
    </section>
  );
}
