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
describe("HistoryDrawer", () => {
  it("is inert when closed", () => {
    const { container } = show(false);
    expect(container.querySelector("[data-open]")).toHaveAttribute("inert");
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
