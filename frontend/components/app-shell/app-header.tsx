"use client";

import { Menu } from "lucide-react";
import AccountMenu from "@/components/landing/navbar/account-menu";
import { useT } from "@/components/i18n/i18n-provider";
import { useAuthStore } from "@/stores/auth-store";
import styles from "./app-shell.module.css";
import headerStyles from "./app-header.module.css";
import lightStyles from "./account-light.module.css";
import AppNav from "./app-nav";
import AppLogo from "./app-logo";
import AppHeaderAvatar from "./app-header-avatar";
import TogglePair from "@/components/toggles/toggle-pair";

export default function AppHeader({
  openDrawer,
  drawerOpen,
  newChat,
  whiteSurface = false,
}: {
  openDrawer: () => void;
  drawerOpen: boolean;
  newChat: () => void;
  chat?: boolean;
  whiteSurface?: boolean;
}) {
  const user = useAuthStore((state) => state.user);
  const { t } = useT();
  return (
    <header className={headerStyles.header}>
      <button
        className={`${styles.pill} ${styles.snow} ${styles.round} ${headerStyles.menu}`}
        type="button"
        aria-label={t("app.header.history")}
        aria-expanded={drawerOpen}
        onClick={openDrawer}
      >
        <Menu size={21} />
      </button>
      <AppLogo newChat={newChat} whiteSurface={whiteSurface} />
      <AppNav />
      <div
        className={`${headerStyles.account} ${lightStyles.scope}`}
        data-tour="account"
      >
        {user && (
          <AccountMenu
            user={user}
            app
            surface={whiteSurface ? "light" : undefined}
          />
        )}
      </div>
      <div className={headerStyles.toggles}>
        <TogglePair compact />
      </div>
      {user && <AppHeaderAvatar user={user} onClick={openDrawer} />}
    </header>
  );
}
