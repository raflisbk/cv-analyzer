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

it("closes the narrow overlay sheet on Escape", () => {
  stubWidth(false);
  const { result } = renderHook(() => useAppWorkspaceEditorPanel());
  act(() => result.current.toggle());
  expect(result.current.open).toBe(true);
  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  });
  expect(result.current.open).toBe(false);
});

it("keeps the wide panel open on Escape", () => {
  stubWidth(true);
  const { result } = renderHook(() => useAppWorkspaceEditorPanel());
  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  });
  expect(result.current.open).toBe(true);
});
