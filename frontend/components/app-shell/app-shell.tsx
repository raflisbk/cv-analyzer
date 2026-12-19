"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import AppHeader from "./app-header";
import HistoryDrawer from "./history-drawer";
import { useHistoryDrawerOpen } from "@/hooks/use-app-shell-history-drawer";
import PathyProvider from "@/components/pathy/pathy-provider";
import PathyGenie from "@/components/pathy/genie/pathy-genie";
import { clearActiveConversation } from "@/lib/active-conversation";
import {
  isChatRoute,
  isWhiteSurfaceRoute,
  isWorkspaceRoute,
} from "./chat-route";
import styles from "./app-shell.module.css";
import chatStyles from "./app-shell-chat.module.css";

export default function AppShell({ children }: { children: ReactNode }) {
  const drawerOpen = useHistoryDrawerOpen((state) => state.open);
  const setDrawerOpen = useHistoryDrawerOpen((state) => state.setOpen);
  const [chatKey, setChatKey] = useState(0);
  const pathname = usePathname();
  const chat = isChatRoute(pathname);
  const whiteSurface = isWhiteSurfaceRoute(pathname);
  const workspace = isWorkspaceRoute(pathname);
  const newChat = () => {
    clearActiveConversation();
    if (pathname === "/app") {
      setChatKey((value) => value + 1);
    }
  };
  return (
    <PathyProvider>
      <div
        className={`${styles.app} ${whiteSurface ? chatStyles.chat : ""}`}
        data-chat={chat}
      >
        <svg
          className={styles.waves}
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M600 0C800 160 1050 90 1180 205S1400 190 1440 230V0Z" />
          <path d="M0 640C250 560 370 680 660 675S1170 400 1440 485V900H0Z" />
          <path d="M0 790C260 710 550 850 820 810S1240 700 1440 735V900H0Z" />
        </svg>
        {!workspace && (
          <AppHeader
            openDrawer={() => setDrawerOpen(true)}
            drawerOpen={drawerOpen}
            newChat={newChat}
            chat={chat}
            whiteSurface={whiteSurface}
          />
        )}
        <main className={styles.main} key={chatKey}>
          {children}
        </main>
        <HistoryDrawer
          open={drawerOpen}
          close={() => setDrawerOpen(false)}
          newChat={newChat}
        />
        <PathyGenie />
      </div>
    </PathyProvider>
  );
}
