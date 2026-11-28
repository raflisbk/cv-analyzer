"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useConversationManage } from "@/hooks/use-conversation-manage";
import type { ConversationSummary } from "@/lib/app-api/conversations.types";

export const UNDO_MS = 8000;

interface Pending {
  row: ConversationSummary;
  wasActive: boolean;
}

export function useDeleteUndo(activeId: string | null) {
  const manage = useConversationManage();
  const router = useRouter();
  const [pending, setPending] = useState<Pending | null>(null);
  const pendingRef = useRef<Pending | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const settle = useCallback(
    (navigate: boolean) => {
      clearTimeout(timer.current);
      const previous = pendingRef.current;
      pendingRef.current = null;
      setPending(null);
      if (navigate && previous?.wasActive) {
        router.push("/app");
      }
    },
    [router],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  async function requestDelete(row: ConversationSummary) {
    settle(true);
    const next = { row, wasActive: row.id === activeId };
    pendingRef.current = next;
    setPending(next);
    timer.current = setTimeout(() => settle(true), UNDO_MS);
    const deleted = await manage.remove(row.id);
    if (!deleted && pendingRef.current === next) {
      settle(false);
    }
  }

  async function undo() {
    const current = pendingRef.current;
    if (!current) {
      return;
    }
    settle(false);
    await manage.restore(current.row);
  }

  return {
    pendingId: pending?.row.id ?? null,
    requestDelete,
    undo,
    rename: manage.rename,
    pin: manage.pin,
  };
}
