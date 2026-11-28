import type { ConversationSummary } from "@/lib/app-api/conversations.types";

export type GroupKey = "pinned" | "today" | "yesterday" | "lastWeek" | "older";

export interface HistoryGroupData {
  key: GroupKey;
  items: ConversationSummary[];
}

const ORDER: GroupKey[] = ["pinned", "today", "yesterday", "lastWeek", "older"];
const LAST_WEEK_DAYS = 7;

function startOfDay(time: number) {
  const date = new Date(time);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function daysAgo(updatedAt: string, now: number) {
  const gap =
    startOfDay(now).getTime() - startOfDay(Date.parse(updatedAt)).getTime();
  return Math.round(gap / 86400000);
}

function dateGroup(item: ConversationSummary, now: number): GroupKey {
  const days = daysAgo(item.updatedAt, now);
  if (days <= 0) {
    return "today";
  }
  if (days === 1) {
    return "yesterday";
  }
  return days <= LAST_WEEK_DAYS ? "lastWeek" : "older";
}

function newestFirst(field: "updatedAt" | "pinnedAt") {
  return (a: ConversationSummary, b: ConversationSummary) =>
    Date.parse(b[field] ?? b.updatedAt) - Date.parse(a[field] ?? a.updatedAt);
}

export function groupConversations(
  items: ConversationSummary[],
  now = Date.now(),
): HistoryGroupData[] {
  const buckets = new Map<GroupKey, ConversationSummary[]>();
  for (const item of items) {
    const key = item.pinned ? "pinned" : dateGroup(item, now);
    buckets.set(key, [...(buckets.get(key) ?? []), item]);
  }
  return ORDER.filter((key) => buckets.has(key)).map((key) => ({
    key,
    items: [...buckets.get(key)!].sort(
      newestFirst(key === "pinned" ? "pinnedAt" : "updatedAt"),
    ),
  }));
}
