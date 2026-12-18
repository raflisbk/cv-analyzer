"use client";

import { useId } from "react";
import { useAppShellHistoryDrawer } from "@/hooks/use-app-shell-history-drawer";
import HistoryDrawerBody from "./history-drawer-body";
import drawerStyles from "./drawer.module.css";

export default function HistoryDrawer({
  open,
  close,
  newChat,
}: {
  open: boolean;
  close: () => void;
  newChat: () => void;
}) {
  const state = useAppShellHistoryDrawer(open, close);
  const titleId = useId();
  return (
    <>
      {open && (
        <button
          className={drawerStyles.scrim}
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={close}
        />
      )}
      <section
        ref={state.ref}
        className={drawerStyles.drawer}
        data-open={open}
        inert={!open}
        aria-hidden={!open}
        role={open ? "dialog" : undefined}
        aria-modal={open ? true : undefined}
        aria-labelledby={open ? titleId : undefined}
      >
        <HistoryDrawerBody
          state={state}
          close={close}
          newChat={newChat}
          titleId={titleId}
        />
      </section>
    </>
  );
}
