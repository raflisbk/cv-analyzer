import { afterEach, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useAppWorkspaceEditorPanel } from "@/hooks/use-app-workspace-editor-panel";

afterEach(() => vi.unstubAllGlobals());

function stubWidth(wide: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: wide }) as MediaQueryList),
  );
}

it("opens the panel by default on wide screens and toggles it", () => {
  stubWidth(true);
  const { result } = renderHook(() => useAppWorkspaceEditorPanel());
  expect(result.current.open).toBe(true);
  act(() => result.current.toggle());
  expect(result.current.open).toBe(false);
});

it("starts with the overlay sheet closed below 1100px", () => {
  stubWidth(false);
  const { result } = renderHook(() => useAppWorkspaceEditorPanel());
  expect(result.current.open).toBe(false);
});
