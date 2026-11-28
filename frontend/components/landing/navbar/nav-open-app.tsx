"use client";

import Link from "next/link";
import { useT } from "@/components/i18n/i18n-provider";
import styles from "./nav-actions.module.css";

export default function NavOpenApp() {
  const { t } = useT();
  return (
    <Link href="/app" className={styles.openApp}>
      {t("nav.openApp")}
    </Link>
  );
}
