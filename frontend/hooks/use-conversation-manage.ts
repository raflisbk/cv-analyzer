"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useT } from "@/components/i18n/i18n-provider";
import {
  CONVERSATIONS_KEY,
  insertRow,
  mergeServerRow,
  patchRow,
  removeRow,
} from "@/components/app-shell/history/conversation-cache";
import {
  deleteConversation,
  pinConversation,
  renameConversation,
  restoreConversation,
} from "@/lib/app-api/conversations";
import type { ConversationSummary } from "@/lib/app-api/conversations.types";

type Rows = ConversationSummary[];
type Snapshot = [readonly unknown[], Rows | undefined][];

export function useConversationManage() {
  const client = useQueryClient();
  const { t } = useT();

  async function applyOptimistic(change: (rows: Rows) => Rows) {
    await client.cancelQueries({ queryKey: CONVERSATIONS_KEY });
    const snapshot = client.getQueriesData<Rows>({
      queryKey: CONVERSATIONS_KEY,
    });
    client.setQueriesData<Rows>({ queryKey: CONVERSATIONS_KEY }, (rows) =>
      rows ? change(rows) : rows,
    );
    return snapshot;
  }

  const rollback = (snapshot: Snapshot) =>
    snapshot.forEach(([key, rows]) =>
      client.setQueryData<Rows>(key, rows as Rows),
    );

  const settle = () =>
    client.invalidateQueries({ queryKey: CONVERSATIONS_KEY });

  async function run<T>(
    change: (rows: Rows) => Rows,
    request: () => Promise<T>,
    failure: string,
    onSuccess?: (result: T) => void,
  ) {
    const snapshot = await applyOptimistic(change);
    try {
      const result = await request();
      onSuccess?.(result);
      return true;
    } catch {
      rollback(snapshot);
      toast.error(failure);
      return false;
    } finally {
      void settle();
    }
  }

  const applyServerRow = (server: ConversationSummary) =>
    client.setQueriesData<Rows>({ queryKey: CONVERSATIONS_KEY }, (rows) =>
      rows ? mergeServerRow(rows, server) : rows,
    );

  return {
    rename: (id: string, title: string) =>
      run(
        (rows) => patchRow(rows, id, { title }),
        () => renameConversation(id, title),
        t("app.history.renameError"),
        applyServerRow,
      ),
    pin: (id: string, pinned: boolean) =>
      run(
        (rows) => patchRow(rows, id, { pinned }),
        () => pinConversation(id, pinned),
        t("app.history.pinError"),
        applyServerRow,
      ),
    remove: (id: string) =>
      run(
        (rows) => removeRow(rows, id),
        () => deleteConversation(id),
        t("app.history.deleteError"),
      ),
    restore: (row: ConversationSummary) =>
      run(
        (rows) => insertRow(rows, row),
        () => restoreConversation(row.id),
        t("app.history.restoreError"),
      ),
  };
}
