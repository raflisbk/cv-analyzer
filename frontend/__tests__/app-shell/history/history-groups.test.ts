import { describe, expect, it } from "vitest";
import { groupConversations } from "@/components/app-shell/history/history-groups";
import { conversation } from "./conversation-item";

const now = new Date(2026, 10, 28, 0, 30).getTime();
const at = (year: number, month: number, day: number, hour = 12, minute = 0) =>
  new Date(year, month, day, hour, minute).toISOString();

function keyOf(updatedAt: string) {
  const groups = groupConversations([conversation("x", { updatedAt })], now);
  return groups[0].key;
}

describe("groupConversations", () => {
  it("keeps a chat from just after midnight in today", () => {
    expect(keyOf(at(2026, 10, 28, 0, 5))).toBe("today");
  });

  it("moves a chat from one minute before midnight to yesterday", () => {
    expect(keyOf(at(2026, 10, 27, 23, 59))).toBe("yesterday");
  });

  it("keeps a chat from seven calendar days ago in the last week", () => {
    expect(keyOf(at(2026, 10, 21, 23, 59))).toBe("lastWeek");
  });

  it("moves a chat from eight calendar days ago to older", () => {
    expect(keyOf(at(2026, 10, 20, 23, 59))).toBe("older");
  });

  it("treats a future timestamp as today", () => {
    expect(keyOf(at(2026, 10, 29))).toBe("today");
  });

  it("puts pinned chats first, newest pin first, regardless of age", () => {
    const groups = groupConversations(
      [
        conversation("fresh", { updatedAt: at(2026, 10, 28, 0, 10) }),
        conversation("old-pin", {
          updatedAt: at(2026, 9, 1),
          pinned: true,
          pinnedAt: at(2026, 10, 1),
        }),
        conversation("new-pin", {
          updatedAt: at(2026, 9, 2),
          pinned: true,
          pinnedAt: at(2026, 10, 20),
        }),
      ],
      now,
    );
    expect(groups.map((group) => group.key)).toEqual(["pinned", "today"]);
    expect(groups[0].items.map((item) => item.id)).toEqual([
      "new-pin",
      "old-pin",
    ]);
  });

  it("omits empty groups and sorts each group newest first", () => {
    const groups = groupConversations(
      [
        conversation("a", { updatedAt: at(2026, 10, 28, 0, 5) }),
        conversation("b", { updatedAt: at(2026, 10, 28, 0, 20) }),
      ],
      now,
    );
    expect(groups).toHaveLength(1);
    expect(groups[0].items.map((item) => item.id)).toEqual(["b", "a"]);
  });
});
