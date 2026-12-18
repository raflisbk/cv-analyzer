"use client";

import Image from "next/image";
import { useT } from "@/components/i18n/i18n-provider";
import { pathyPoseSrc } from "@/lib/pathy/pose";
import styles from "./cvs-empty.module.css";

export default function CvsEmptyPathy() {
  const { t } = useT();
  return (
    <figure className={styles.pathy}>
      <span className={styles.circle} aria-hidden="true" />
      <Image
        className={styles.pathyImage}
        src={pathyPoseSrc("hello")}
        alt={t("app.cvs.emptyPathyAlt")}
        width={376}
        height={440}
        sizes="(max-width: 860px) 150px, 320px"
        priority
      />
      <figcaption className={styles.hand}>
        {t("app.cvs.emptyPathyNote")}
      </figcaption>
    </figure>
  );
}
