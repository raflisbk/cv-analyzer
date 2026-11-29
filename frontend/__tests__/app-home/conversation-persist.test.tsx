import { afterEach, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { localeWrapper } from "../i18n/render-with-locale";
import { useConversationHome } from "@/hooks/use-conversation-home";
import { createConversation } from "@/lib/app-api/conversations";
import { readActiveConversation } from "@/lib/active-conversation";
import { uploadFile } from "@/lib/api";

vi.mock("@/lib/app-api/conversations", () => ({
  createConversation: vi.fn(),
  sendMessage: vi.fn(),
}));
vi.mock("@/lib/api", async (original) => ({
  ...(await original<typeof import("@/lib/api")>()),
  uploadFile: vi.fn(),
}));

afterEach(() => {
  vi.clearAllMocks();
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});

const pdf = new File(["x"], "cv.pdf", { type: "application/pdf" });

function show() {
  const client = new QueryClient();
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const view = renderHook(() => useConversationHome(), {
    wrapper: ({ children }: { children: ReactNode }) =>
      localeWrapper({
        children: (
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        ),
      }),
  });
  return { ...view, invalidate, client };
}

it("persists the conversation at upload, before any message is sent", async () => {
  vi.mocked(uploadFile).mockResolvedValue({ job_id: "job" });
  vi.mocked(createConversation).mockResolvedValue({
    id: "chat",
    title: "New chat",
    scope: { type: "cv", jobId: "job", fileName: "cv.pdf" },
    updatedAt: "now",
  });
  const { result, invalidate } = show();
  await act(async () => {
    await result.current.startAnalysis(pdf, "");
  });
  expect(createConversation).toHaveBeenCalledWith("job");
  expect(readActiveConversation()).toBe("chat");
  expect(window.location.pathname).toBe("/app/chat/chat");
  expect(invalidate).toHaveBeenCalledWith({ queryKey: ["app-conversations"] });
});

it("keeps the analysis when the conversation cannot be created", async () => {
  vi.mocked(uploadFile).mockResolvedValue({ job_id: "job" });
  vi.mocked(createConversation).mockRejectedValue(new Error("offline"));
  const { result } = show();
  await act(async () => {
    await result.current.startAnalysis(pdf, "");
  });
  await waitFor(() => expect(result.current.analysis?.jobId).toBe("job"));
  expect(readActiveConversation()).toBeNull();
});

it("does not create a conversation when the upload fails", async () => {
  vi.mocked(uploadFile).mockRejectedValue(new Error("bad"));
  const { result } = show();
  await act(async () => {
    await result.current.startAnalysis(pdf, "");
  });
  expect(createConversation).not.toHaveBeenCalled();
  expect(result.current.analysis).toBeNull();
});

it("creates one conversation when upload and a message race", async () => {
  vi.mocked(uploadFile).mockResolvedValue({ job_id: "job" });
  vi.mocked(createConversation).mockResolvedValue({
    id: "chat",
    title: "New chat",
    scope: { type: "cv", jobId: "job", fileName: "cv.pdf" },
    updatedAt: "now",
  });
  const { result } = show();
  await act(async () => {
    await Promise.all([
      result.current.startAnalysis(pdf, ""),
      result.current.send("hello"),
    ]);
  });
  expect(createConversation).toHaveBeenCalledTimes(1);
});

it("adds the row to a cached history list and refetches it", async () => {
  vi.mocked(uploadFile).mockResolvedValue({ job_id: "job" });
  const row = {
    id: "chat",
    title: "New chat",
    scope: { type: "cv" as const, jobId: "job", fileName: "cv.pdf" },
    updatedAt: "now",
  };
  vi.mocked(createConversation).mockResolvedValue(row);
  const { result, client } = show();
  client.setQueryData(["app-conversations"], []);
  await act(async () => {
    await result.current.startAnalysis(pdf, "");
  });
  expect(client.getQueryData(["app-conversations"])).toEqual([row]);
});
