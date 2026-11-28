"use client";

import Link from "next/link";
import { useT } from "@/components/i18n/i18n-provider";
import styles from "./history-feedback.module.css";

const ROWS = [0, 1, 2, 3, 4, 5];

function PathyMark() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
      <rect x="10" y="8" width="44" height="48" rx="12" fill="var(--app-red)" />
      <path d="M42 8h12v12z" fill="var(--app-tag)" />
      <rect
        x="16"
        y="22"
        width="32"
        height="20"
        rx="9"
        fill="var(--app-paper)"
      />
      <circle cx="26" cy="32" r="4" fill="var(--app-chip)" />
      <circle cx="38" cy="32" r="4" fill="var(--app-chip)" />
      <path
        d="M27 48q5 4 10 0"
        stroke="var(--app-punk)"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LoadingRows() {
  const { t } = useT();
  return (
    <ul className={styles.skeleton} aria-label={t("app.history.loading")}>
      {ROWS.map((row) => (
        <li key={row} />
      ))}
    </ul>
  );
}

export function EmptyHistory({ start }: { start: () => void }) {
  const { t } = useT();
  return (
    <div className={styles.state}>
      <PathyMark />
      <span className={styles.hand}>{t("app.history.emptyHand")}</span>
      <b>{t("app.history.emptyTitle")}</b>
      <span>{t("app.history.emptyBody")}</span>
      <Link href="/app" className={styles.stateButton} onClick={start}>
        {t("app.history.startChat")}
      </Link>
    </div>
  );
}

export function NoMatches() {
  const { t } = useT();
  return (
    <div className={styles.state}>
      <b>{t("app.history.noMatch")}</b>
      <span>{t("app.history.noMatchBody")}</span>
    </div>
  );
}

export function LoadFailed({ retry }: { retry: () => void }) {
  const { t } = useT();
  return (
    <div className={styles.state} role="alert">
      <p>{t("app.history.loadError")}</p>
      <button type="button" className={styles.stateButton} onClick={retry}>
        {t("app.history.retry")}
      </button>
    </div>
  );
}
