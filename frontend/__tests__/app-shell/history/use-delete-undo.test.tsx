import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import {
  UNDO_MS,
  useDeleteUndo,
} from "@/components/app-shell/history/use-delete-undo";
import { conversation } from "./conversation-item";

const push = vi.fn();
const manage = {
  remove: vi.fn(),
  restore: vi.fn(),
  rename: vi.fn(),
  pin: vi.fn(),
};

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/hooks/use-conversation-manage", () => ({
  useConversationManage: () => manage,
}));

const first = conversation("one");
const second = conversation("two");

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  manage.remove.mockResolvedValue(true);
  manage.restore.mockResolvedValue(true);
});
afterEach(() => vi.useRealTimers());

async function deleteRow(
  result: { current: ReturnType<typeof useDeleteUndo> },
  row: typeof first,
) {
  await act(async () => void (await result.current.requestDelete(row)));
}

describe("useDeleteUndo", () => {
  it("shows one pending delete and removes the row at once", async () => {
    const { result } = renderHook(() => useDeleteUndo(null));
    await deleteRow(result, first);
    expect(manage.remove).toHaveBeenCalledWith("one");
    expect(result.current.pendingId).toBe("one");
  });

  it("hides the toast after eight seconds without navigating", async () => {
    const { result } = renderHook(() => useDeleteUndo("other"));
    await deleteRow(result, first);
    act(() => void vi.advanceTimersByTime(UNDO_MS));
    expect(result.current.pendingId).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });

  it("leaves the open chat only after the toast would expire", async () => {
    const { result } = renderHook(() => useDeleteUndo("one"));
    await deleteRow(result, first);
    act(() => void vi.advanceTimersByTime(UNDO_MS - 1));
    expect(push).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(1));
    expect(push).toHaveBeenCalledWith("/app");
  });

  it("restores the row and cancels the navigation on undo", async () => {
    const { result } = renderHook(() => useDeleteUndo("one"));
    await deleteRow(result, first);
    await act(async () => void (await result.current.undo()));
    expect(manage.restore).toHaveBeenCalledWith(first);
    expect(result.current.pendingId).toBeNull();
    act(() => void vi.advanceTimersByTime(UNDO_MS * 2));
    expect(push).not.toHaveBeenCalled();
  });

  it("finalises the previous delete when a new one starts", async () => {
    const { result } = renderHook(() => useDeleteUndo("one"));
    await deleteRow(result, first);
    await deleteRow(result, second);
    expect(push).toHaveBeenCalledWith("/app");
    expect(result.current.pendingId).toBe("two");
    await act(async () => void (await result.current.undo()));
    expect(manage.restore).toHaveBeenCalledWith(second);
    expect(manage.restore).toHaveBeenCalledTimes(1);
  });

  it("drops the toast when the delete fails", async () => {
    manage.remove.mockResolvedValue(false);
    const { result } = renderHook(() => useDeleteUndo("one"));
    await deleteRow(result, first);
    expect(result.current.pendingId).toBeNull();
    act(() => void vi.advanceTimersByTime(UNDO_MS));
    expect(push).not.toHaveBeenCalled();
  });

  it("does nothing on undo without a pending delete", async () => {
    const { result } = renderHook(() => useDeleteUndo(null));
    await act(async () => void (await result.current.undo()));
    expect(manage.restore).not.toHaveBeenCalled();
  });
});
