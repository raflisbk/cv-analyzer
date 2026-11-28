import { vi } from "vitest";
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import HistoryDrawer from "@/components/app-shell/history-drawer";
import { withLocale } from "../../i18n/with-locale";
import { conversation } from "./conversation-item";

export function show(open: boolean, close = vi.fn(), newChat = vi.fn()) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return {
    close,
    newChat,
    ...render(
      <QueryClientProvider client={client}>
        {withLocale(
          <HistoryDrawer open={open} close={close} newChat={newChat} />,
        )}
      </QueryClientProvider>,
    ),
  };
}

export const today = new Date().toISOString();
export const sample = [
  conversation("one", {
    title: "Review my CV",
    scope: { type: "cv", jobId: "job-1", fileName: "one.pdf" },
    updatedAt: today,
  }),
  conversation("two", {
    title: "Interview prep",
    pinned: true,
    pinnedAt: today,
    updatedAt: today,
  }),
];
