import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import {
  deleteConversation,
  listConversations,
  restoreConversation,
  searchConversations,
} from "@/lib/app-api/conversations";
import { conversation } from "./history/conversation-item";
import { sample, show, today } from "./history/mount-drawer";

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
