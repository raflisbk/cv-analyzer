import type { ConversationSummary } from "@/lib/app-api/conversations.types";

export function conversation(
  id: string,
  overrides: Partial<ConversationSummary> = {},
): ConversationSummary {
  return {
    id,
    title: `Chat ${id}`,
    scope: { type: "general" },
    updatedAt: new Date().toISOString(),
    pinned: false,
    pinnedAt: null,
    ...overrides,
  };
}
