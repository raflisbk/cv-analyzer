import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import HistoryDrawer from "@/components/app-shell/history-drawer";
import { withLocale } from "../i18n/with-locale";
import {
  deleteConversation,
  listConversations,
  restoreConversation,
  searchConversations,
} from "@/lib/app-api/conversations";
import { conversation } from "./history/conversation-item";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/app/chat/one",
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));
vi.mock("@/lib/app-api/conversations", () => ({
  listConversations: vi.fn(),
  searchConversations: vi.fn(),
  renameConversation: vi.fn(),
  pinConversation: vi.fn(),
  deleteConversation: vi.fn(),
  restoreConversation: vi.fn(),
}));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});
function show(open: boolean, close = vi.fn(), newChat = vi.fn()) {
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

const today = new Date().toISOString();
const sample = [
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

describe("HistoryDrawer", () => {
  it("is inert when closed", () => {
    const { container } = show(false);
    expect(container.querySelector("aside")).toHaveAttribute("inert");
  });

  it("shows CV history links, traps focus and closes on Escape", async () => {
    vi.mocked(listConversations).mockResolvedValue(sample);
    const { close } = show(true);
    expect(await screen.findByText("Review my CV")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Review my CV/ })).toHaveAttribute(
      "href",
      "/app/chat/one",
    );
    expect(document.activeElement).toHaveAttribute(
      "aria-label",
      "Close chat history",
    );
    fireEvent.keyDown(document, { key: "Escape" });
    expect(close).toHaveBeenCalled();
  });

  it("lists chats in a labelled navigation with pinned first", async () => {
    vi.mocked(listConversations).mockResolvedValue(sample);
    show(true);
    const nav = await screen.findByRole("navigation", { name: "Chat list" });
    const headings = within(nav).getAllByRole("heading", { level: 2 });
    expect(headings.map((heading) => heading.textContent)).toEqual([
      "Pinned",
      "Today",
    ]);
    expect(
      within(nav).getByRole("link", { name: /Review my CV/ }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("shows six skeleton rows while loading", () => {
    vi.mocked(listConversations).mockReturnValue(new Promise(() => {}));
    show(true);
    const rows = within(screen.getByLabelText("Loading chats")).getAllByRole(
      "listitem",
    );
    expect(rows).toHaveLength(6);
  });

  it("shows the empty state and starts a chat from it", async () => {
    vi.mocked(listConversations).mockResolvedValue([]);
    const { close, newChat } = show(true);
    expect(await screen.findByText("no chats yet")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Start a chat" }));
    expect(newChat).toHaveBeenCalled();
    expect(close).toHaveBeenCalled();
  });

  it("shows an error with a retry that loads the chats again", async () => {
    vi.mocked(listConversations)
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValue(sample);
    show(true);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not load your chats.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Review my CV")).toBeInTheDocument();
  });
});

describe("HistoryDrawer search", () => {
  it("waits for the debounce, then highlights matches and shows the snippet", async () => {
    vi.mocked(listConversations).mockResolvedValue(sample);
    vi.mocked(searchConversations).mockResolvedValue([
      conversation("two", {
        title: "Interview prep",
        snippet: "Practise the salary question",
        updatedAt: today,
      }),
    ]);
    show(true);
    await screen.findByText("Review my CV");
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "salary" },
    });
    expect(searchConversations).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(searchConversations).toHaveBeenCalledWith("salary"),
    );
    expect((await screen.findByText("salary")).tagName).toBe("MARK");
    expect(screen.queryByText("Review my CV")).not.toBeInTheDocument();
  });

  it("shows an empty message when nothing matches", async () => {
    vi.mocked(listConversations).mockResolvedValue(sample);
    vi.mocked(searchConversations).mockResolvedValue([]);
    show(true);
    await screen.findByText("Review my CV");
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "zzz" },
    });
    expect(await screen.findByText("Nothing matches")).toBeInTheDocument();
  });

  it("clears on Escape without closing the drawer and restores the list", async () => {
    vi.mocked(listConversations).mockResolvedValue(sample);
    vi.mocked(searchConversations).mockResolvedValue([]);
    const { close } = show(true);
    await screen.findByText("Review my CV");
    const field = screen.getByRole("searchbox");
    fireEvent.change(field, { target: { value: "zzz" } });
    await screen.findByText("Nothing matches");
    fireEvent.keyDown(field, { key: "Escape" });
    expect(close).not.toHaveBeenCalled();
    expect(field).toHaveValue("");
    expect(await screen.findByText("Review my CV")).toBeInTheDocument();
  });
});

describe("HistoryDrawer delete", () => {
  it("shows the undo toast and brings the chat back on Undo", async () => {
    vi.mocked(listConversations).mockResolvedValue(sample);
    vi.mocked(deleteConversation).mockResolvedValue({
      id: "two",
      deletedAt: "",
      restoreUntil: "",
    });
    vi.mocked(restoreConversation).mockResolvedValue(sample[1]);
    show(true);
    await screen.findByText("Interview prep");
    const row = screen.getByText("Interview prep").closest("li")!;
    fireEvent.click(within(row).getByRole("button", { name: "Chat menu" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    const toast = await screen.findByText(
      "Chat deleted",
      {},
      { timeout: 2000 },
    );
    expect(toast.closest("[role=status]")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() =>
      expect(restoreConversation).toHaveBeenCalledWith("two"),
    );
    expect(screen.queryByText("Chat deleted")).not.toBeInTheDocument();
  });
});
