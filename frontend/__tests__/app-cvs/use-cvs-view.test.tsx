import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useCvsView } from "@/hooks/use-cvs-view";

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("useCvsView", () => {
  it("defaults to cards", () => {
    const { result } = renderHook(() => useCvsView());
    expect(result.current[0]).toBe("grid");
  });
  it("restores a stored rows choice", () => {
    window.localStorage.setItem("mycvs-view", "list");
    const { result } = renderHook(() => useCvsView());
    expect(result.current[0]).toBe("list");
  });
  it("persists the choice", () => {
    const { result } = renderHook(() => useCvsView());
    act(() => result.current[1]("list"));
    expect(result.current[0]).toBe("list");
    expect(window.localStorage.getItem("mycvs-view")).toBe("list");
  });
  it("ignores an unknown stored value", () => {
    window.localStorage.setItem("mycvs-view", "weird");
    const { result } = renderHook(() => useCvsView());
    expect(result.current[0]).toBe("grid");
  });
  it("still works when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { result } = renderHook(() => useCvsView());
    expect(result.current[0]).toBe("grid");
    act(() => result.current[1]("list"));
    expect(result.current[0]).toBe("list");
  });
});
