import type {
  ConversationPatch,
  ConversationSummary,
} from "@/lib/app-api/conversations.types";

export const CONVERSATIONS_KEY = ["app-conversations"] as const;

export function patchRow(
  list: ConversationSummary[],
  id: string,
  patch: ConversationPatch,
): ConversationSummary[] {
  return list.map((row) => {
    if (row.id !== id) {
      return row;
    }
    const next = { ...row };
    if (patch.title !== undefined) {
      next.title = patch.title;
    }
    if (patch.pinned !== undefined) {
      next.pinned = patch.pinned;
      next.pinnedAt = patch.pinned ? new Date().toISOString() : null;
    }
    return next;
  });
}

export function removeRow(list: ConversationSummary[], id: string) {
  return list.filter((row) => row.id !== id);
}

export function insertRow(
  list: ConversationSummary[],
  row: ConversationSummary,
) {
  return list.some((item) => item.id === row.id) ? list : [...list, row];
}

export function mergeServerRow(
  list: ConversationSummary[],
  server: ConversationSummary,
) {
  return list.map((row) =>
    row.id === server.id ? { ...server, snippet: row.snippet } : row,
  );
}
