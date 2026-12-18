"use client";

import Image from "next/image";
import { useT } from "@/components/i18n/i18n-provider";
import { pathyPoseSrc } from "@/lib/pathy/pose";
import styles from "./cvs-error.module.css";

export default function CvsError({
  retrying,
  onRetry,
}: {
  retrying: boolean;
  onRetry: () => void;
}) {
  const { t } = useT();
  return (
    <section
      className={styles.card}
      role="alert"
      aria-labelledby="cvs-error-title"
    >
      <Image
        className={styles.pathy}
        src={pathyPoseSrc("sad")}
        alt=""
        width={132}
        height={186}
        unoptimized
      />
      <h2 id="cvs-error-title" className={styles.title}>
        {t("app.cvs.loadError")}
      </h2>
      <p className={styles.body}>{t("app.cvs.loadErrorBody")}</p>
      <button
        type="button"
        className={styles.retry}
        disabled={retrying}
        aria-busy={retrying || undefined}
        onClick={onRetry}
      >
        {t("app.cvs.retry")}
      </button>
    </section>
  );
}
