"use client";

import type { ConversationSummary } from "@/lib/app-api/conversations.types";
import RenameField from "./rename-field";
import { RowIcon } from "./row-link";
import styles from "./history-row.module.css";

export default function RenameRow({
  item,
  commit,
  cancel,
}: {
  item: ConversationSummary;
  commit: (title: string) => void;
  cancel: () => void;
}) {
  return (
    <div className={styles.link}>
      <RowIcon item={item} />
      <RenameField title={item.title} commit={commit} cancel={cancel} />
    </div>
  );
}
