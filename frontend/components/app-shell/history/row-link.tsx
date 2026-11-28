"use client";

import Link from "next/link";
import { useT } from "@/components/i18n/i18n-provider";
import type { ConversationSummary } from "@/lib/app-api/conversations.types";
import Highlight, { centerOnMatch, splitMatch } from "./highlight";
import { ChatIcon, DocIcon, PinIcon } from "./history-icons";
import styles from "./history-row.module.css";

export function RowIcon({ item }: { item: ConversationSummary }) {
  return (
    <span className={styles.icon}>
      {item.scope.type === "cv" ? <DocIcon /> : <ChatIcon />}
    </span>
  );
}

interface RowLinkProps {
  item: ConversationSummary;
  active: boolean;
  term: string;
  tabbable: boolean;
  close: () => void;
}

export default function RowLink({
  item,
  active,
  term,
  tabbable,
  close,
}: RowLinkProps) {
  const { t } = useT();
  const showSnippet =
    Boolean(item.snippet) &&
    Boolean(term.trim()) &&
    !splitMatch(item.title, term);
  return (
    <Link
      className={styles.link}
      href={`/app/chat/${encodeURIComponent(item.id)}`}
      aria-current={active ? "page" : undefined}
      tabIndex={tabbable ? undefined : -1}
      onClick={close}
    >
      <RowIcon item={item} />
      <span className={styles.text}>
        <b>
          <Highlight text={item.title} term={term} />
        </b>
        {showSnippet ? (
          <small>
            <Highlight
              text={centerOnMatch(item.snippet ?? "", term)}
              term={term}
            />
          </small>
        ) : null}
      </span>
      {item.pinned ? (
        <span role="img" aria-label={t("app.history.pinnedMark")}>
          <PinIcon className={styles.pinMark} />
        </span>
      ) : null}
    </Link>
  );
}
