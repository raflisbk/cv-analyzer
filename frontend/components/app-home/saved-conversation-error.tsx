"use client";

import Image from "next/image";
import { useT } from "@/components/i18n/i18n-provider";
import { pathyPoseSrc } from "@/lib/pathy/pose";
import styles from "./saved-conversation-error.module.css";

export default function SavedConversationError({
  onRetry,
}: {
  onRetry: () => void;
}) {
  const { t } = useT();
  return (
    <section className={styles.card} aria-labelledby="conversation-error-title">
      <Image
        className={styles.pathy}
        src={pathyPoseSrc("sad")}
        alt=""
        width={96}
        height={96}
        unoptimized
      />
      <h2 id="conversation-error-title" className={styles.title}>
        {t("app.conversation.loadError")}
      </h2>
      <p className={styles.body} role="alert">
        {t("app.conversation.loadErrorBody")}
      </p>
      <button type="button" className={styles.retry} onClick={onRetry}>
        {t("app.conversation.retry")}
      </button>
    </section>
  );
}
