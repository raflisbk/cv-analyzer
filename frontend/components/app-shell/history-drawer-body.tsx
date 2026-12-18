"use client";

import { usePathname } from "next/navigation";
import { useT } from "@/components/i18n/i18n-provider";
import type { useAppShellHistoryDrawer } from "@/hooks/use-app-shell-history-drawer";
import DrawerAccountFooter from "./drawer-account-footer";
import HistoryDrawerActions from "./history-drawer-actions";
import HistoryList from "./history/history-list";
import UndoToast from "./history/undo-toast";
import { useDeleteUndo } from "./history/use-delete-undo";

type Drawer = ReturnType<typeof useAppShellHistoryDrawer>;
interface HistoryDrawerBodyProps {
  state: Drawer;
  close: () => void;
  newChat: () => void;
  titleId: string;
}

function activeConversationId(pathname: string | null) {
  const match = /^\/app\/chat\/([^/]+)/.exec(pathname ?? "");
  return match ? decodeURIComponent(match[1]) : null;
}

export default function HistoryDrawerBody({
  state,
  close,
  newChat,
  titleId,
}: HistoryDrawerBodyProps) {
  const { t } = useT();
  const activeId = activeConversationId(usePathname());
  const undo = useDeleteUndo(activeId);
  const { user, search, logOut } = state;
  return (
    <>
      <HistoryDrawerActions
        close={close}
        newChat={newChat}
        search={search}
        titleId={titleId}
      />
      <HistoryList
        state={state}
        activeId={activeId}
        close={close}
        newChat={newChat}
        actions={{
          rename: undo.rename,
          pin: undo.pin,
          remove: undo.requestDelete,
        }}
      />
      <UndoToast pendingId={undo.pendingId} onUndo={undo.undo} />
      <DrawerAccountFooter
        name={user?.name ?? user?.email ?? t("app.drawer.account")}
        logOut={logOut}
      />
    </>
  );
}
