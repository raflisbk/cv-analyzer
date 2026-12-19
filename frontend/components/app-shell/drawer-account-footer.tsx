"use client";

import { useT } from "@/components/i18n/i18n-provider";
import DrawerToggles from "./drawer-toggles";
import styles from "./drawer.module.css";

export default function DrawerAccountFooter({
  name,
  logOut,
}: {
  name: string;
  logOut: () => void;
}) {
  const { t } = useT();
  return (
    <>
      <DrawerToggles />
      <div className={styles.drawerFooter}>
        <span>{name}</span>
        <button type="button" className={styles.footerButton} onClick={logOut}>
          {t("app.drawer.logout")}
        </button>
      </div>
    </>
  );
}
