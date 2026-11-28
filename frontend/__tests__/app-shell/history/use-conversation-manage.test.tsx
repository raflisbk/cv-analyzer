import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { useConversationManage } from "@/hooks/use-conversation-manage";
import { CONVERSATIONS_KEY } from "@/components/app-shell/history/conversation-cache";
import * as api from "@/lib/app-api/conversations";
import type { ConversationSummary } from "@/lib/app-api/conversations.types";
import { withLocale } from "../../i18n/with-locale";
import { conversation } from "./conversation-item";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));
vi.mock("@/lib/app-api/conversations", () => ({
  renameConversation: vi.fn(),
  pinConversation: vi.fn(),
  deleteConversation: vi.fn(),
  restoreConversation: vi.fn(),
}));

const rows = [conversation("a", { title: "Alpha" }), conversation("b")];
let client: QueryClient;

function setup() {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(CONVERSATIONS_KEY, rows);
  const wrapper = ({ children }: { children: ReactNode }) =>
    withLocale(
      <QueryClientProvider client={client}>{children}</QueryClientProvider>,
    );
  return renderHook(() => useConversationManage(), { wrapper });
}

const cached = () =>
  client.getQueryData<ConversationSummary[]>(CONVERSATIONS_KEY);

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.useRealTimers());

describe("useConversationManage", () => {
  it("renames the row before the server answers", async () => {
    vi.mocked(api.renameConversation).mockReturnValue(new Promise(() => {}));
    const { result } = setup();
    act(() => void result.current.rename("a", "Beta"));
    await waitFor(() => expect(cached()?.[0].title).toBe("Beta"));
  });

  it("rolls back a failed rename and shows an error toast", async () => {
    vi.mocked(api.renameConversation).mockRejectedValue(new Error("boom"));
    const { result } = setup();
    let saved = true;
    await act(async () => {
      saved = await result.current.rename("a", "Beta");
    });
    expect(saved).toBe(false);
    expect(cached()?.[0].title).toBe("Alpha");
    expect(toast.error).toHaveBeenCalledWith("Could not rename the chat.");
  });

  it("pins the row optimistically", async () => {
    vi.mocked(api.pinConversation).mockReturnValue(new Promise(() => {}));
    const { result } = setup();
    act(() => void result.current.pin("b", true));
    await waitFor(() => expect(cached()?.[1].pinned).toBe(true));
  });

  it("rolls back a failed pin", async () => {
    vi.mocked(api.pinConversation).mockRejectedValue(new Error("boom"));
    const { result } = setup();
    await act(async () => void (await result.current.pin("b", true)));
    expect(cached()?.[1].pinned).toBe(false);
    expect(toast.error).toHaveBeenCalledWith("Could not change the pin.");
  });

  it("removes the row at once and keeps it gone on success", async () => {
    vi.mocked(api.deleteConversation).mockResolvedValue({
      id: "a",
      deletedAt: "",
      restoreUntil: "",
    });
    const { result } = setup();
    await act(async () => void (await result.current.remove("a")));
    expect(cached()?.map((row) => row.id)).toEqual(["b"]);
  });

  it("puts the row back when the delete fails", async () => {
    vi.mocked(api.deleteConversation).mockRejectedValue(new Error("boom"));
    const { result } = setup();
    await act(async () => void (await result.current.remove("a")));
    expect(cached()?.map((row) => row.id)).toEqual(["a", "b"]);
    expect(toast.error).toHaveBeenCalledWith("Could not delete the chat.");
  });

  it("restores a deleted row into the list", async () => {
    vi.mocked(api.restoreConversation).mockResolvedValue(rows[0]);
    const { result } = setup();
    client.setQueryData(CONVERSATIONS_KEY, [rows[1]]);
    await act(async () => void (await result.current.restore(rows[0])));
    expect(cached()?.map((row) => row.id)).toContain("a");
  });

  it("removes the row again when restore fails", async () => {
    vi.mocked(api.restoreConversation).mockRejectedValue(new Error("gone"));
    const { result } = setup();
    client.setQueryData(CONVERSATIONS_KEY, [rows[1]]);
    await act(async () => void (await result.current.restore(rows[0])));
    expect(cached()?.map((row) => row.id)).toEqual(["b"]);
    expect(toast.error).toHaveBeenCalledWith("Could not restore the chat.");
  });
});
