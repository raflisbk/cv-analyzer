import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, screen } from "@testing-library/react";
import { listConversations } from "@/lib/app-api/conversations";
import { sample, show } from "./history/mount-drawer";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/app",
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

describe("HistoryDrawer dialog semantics", () => {
  it("announces the open drawer as a modal dialog named by its title", async () => {
    vi.mocked(listConversations).mockResolvedValue(sample);
    show(true);
    const dialog = await screen.findByRole("dialog", { name: "History" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
  });

  it("keeps the scrim out of the tab order and the accessibility tree", () => {
    vi.mocked(listConversations).mockResolvedValue(sample);
    const { container } = show(true);
    const scrim = container.querySelector("button[aria-hidden='true']");
    expect(scrim).toHaveAttribute("tabindex", "-1");
    expect(
      screen.getAllByRole("button", { name: "Close chat history" }),
    ).toHaveLength(1);
  });

  it("drops the dialog role while closed", () => {
    vi.mocked(listConversations).mockResolvedValue(sample);
    const { container } = show(false);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(container.querySelector("[data-open]")).not.toHaveAttribute(
      "aria-modal",
    );
  });
});
