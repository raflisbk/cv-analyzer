import type { ReactNode } from "react";
import styles from "./history-row.module.css";

export function splitMatch(text: string, term: string) {
  const needle = term.trim().toLowerCase();
  const index = needle ? text.toLowerCase().indexOf(needle) : -1;
  if (index < 0) {
    return null;
  }
  return {
    before: text.slice(0, index),
    match: text.slice(index, index + needle.length),
    after: text.slice(index + needle.length),
  };
}

const LEAD_CHARS = 18;

export function centerOnMatch(text: string, term: string) {
  const parts = splitMatch(text, term);
  if (!parts || parts.before.length <= LEAD_CHARS) {
    return text;
  }
  return `…${text.slice(parts.before.length - LEAD_CHARS)}`;
}

export default function Highlight({
  text,
  term,
}: {
  text: string;
  term: string;
}): ReactNode {
  const parts = splitMatch(text, term);
  if (!parts) {
    return text;
  }
  return (
    <>
      {parts.before}
      <mark className={styles.mark}>{parts.match}</mark>
      {parts.after}
    </>
  );
}
