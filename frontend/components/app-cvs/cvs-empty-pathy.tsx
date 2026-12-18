"use client";

import Image from "next/image";
import { useT } from "@/components/i18n/i18n-provider";
import { pathyPoseSrc } from "@/lib/pathy/pose";
import CvsEmptyOrbit from "./cvs-empty-orbit";
import styles from "./cvs-empty-pathy.module.css";

export default function CvsEmptyPathy() {
  const { t } = useT();
  return (
    <figure className={styles.pathy}>
      <CvsEmptyOrbit />
      <Image
        className={styles.pathyImage}
        src={pathyPoseSrc("hello")}
        alt={t("app.cvs.emptyPathyAlt")}
        width={376}
        height={440}
        sizes="(max-width: 600px) 140px, (max-width: 1200px) 30vw, 360px"
        priority
      />
    </figure>
  );
}
