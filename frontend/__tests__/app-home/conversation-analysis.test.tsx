import { afterEach, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { localeWrapper } from "../i18n/render-with-locale";
import { useConversationHome } from "@/hooks/use-conversation-home";
import { createConversation, sendMessage } from "@/lib/app-api/conversations";
import { uploadFile } from "@/lib/api";

vi.mock("@/lib/app-api/conversations", () => ({
  createConversation: vi.fn(),
  sendMessage: vi.fn(),
}));
vi.mock("@/lib/api", async (original) => ({
  ...(await original<typeof import("@/lib/api")>()),
  uploadFile: vi.fn(),
}));

afterEach(() => vi.clearAllMocks());

const pdf = new File(["x"], "cv.pdf", { type: "application/pdf" });

function show() {
  const client = new QueryClient();
  return renderHook(() => useConversationHome(), {
    wrapper: ({ children }: { children: ReactNode }) =>
      localeWrapper({
        children: (
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        ),
      }),
  });
}

function mockBackend() {
  vi.mocked(uploadFile).mockResolvedValue({ job_id: "job" });
  vi.mocked(createConversation).mockResolvedValue({
    id: "chat",
    title: "t",
    scope: { type: "general" },
    updatedAt: "now",
  });
  vi.mocked(sendMessage).mockResolvedValue({
    id: "r",
    role: "assistant",
    text: "Answer",
  });
}

it("shows the analysis immediately and keeps the prompt pending until complete", async () => {
  mockBackend();
  const { result } = show();
  await act(async () => {
    await result.current.startAnalysis(pdf, "Product Designer");
  });
  expect(result.current.analysis).toMatchObject({
    jobId: "job",
    prompt: "Product Designer",
    promptSent: false,
    complete: false,
  });
  expect(result.current.messages).toHaveLength(0);
  expect(sendMessage).not.toHaveBeenCalled();
});

it("sends the pending prompt once after completion", async () => {
  mockBackend();
  const { result } = show();
  await act(async () => {
    await result.current.startAnalysis(pdf, "Product Designer");
  });
  act(() => result.current.markComplete());
  await waitFor(() =>
    expect(sendMessage).toHaveBeenCalledWith(
      "chat",
      "Product Designer",
      expect.any(Function),
    ),
  );
  expect(createConversation).toHaveBeenCalledWith("job");
  await waitFor(() => expect(result.current.analysis?.promptSent).toBe(true));
  expect(sendMessage).toHaveBeenCalledTimes(1);
});

it("sends nothing after completion when the message was empty", async () => {
  mockBackend();
  const { result } = show();
  await act(async () => {
    await result.current.startAnalysis(pdf, "");
  });
  act(() => result.current.markComplete());
  expect(sendMessage).not.toHaveBeenCalled();
});

it("drops the analysis and reports failure when the upload fails", async () => {
  vi.mocked(uploadFile).mockRejectedValue(new Error("boom"));
  const { result } = show();
  let started = true;
  await act(async () => {
    started = await result.current.startAnalysis(pdf, "x");
  });
  expect(started).toBe(false);
  expect(result.current.analysis).toBeNull();
});
