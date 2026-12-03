import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useAppWorkspacePdfView } from "@/hooks/use-app-workspace-pdf-view";
import {
  fitPageWidth,
  stepPage,
  stepZoom,
} from "@/components/app-workspace/pdf/pdf-view-math";

describe("PDF view math", () => {
  it("fits an A4 page to the stage height", () => {
    expect(fitPageWidth({ width: 1000, height: 600 }, 297 / 210)).toBe(350);
  });

  it("fits to the width when the stage is narrow", () => {
    expect(fitPageWidth({ width: 300, height: 900 }, 297 / 210)).toBe(260);
  });

  it("clamps zoom and page steps", () => {
    expect(stepZoom(1.6, 1)).toBe(1.6);
    expect(stepZoom(0.6, -1)).toBe(0.6);
    expect(stepZoom(1, 1)).toBe(1.1);
    expect(stepPage(1, -1, 3)).toBe(1);
    expect(stepPage(3, 1, 3)).toBe(3);
  });
});

describe("useAppWorkspacePdfView", () => {
  it("zooms, fits and pages within bounds", () => {
    const { result } = renderHook(() => useAppWorkspacePdfView());
    act(() => result.current.setTotal(2));
    act(() => result.current.zoomBy(1));
    expect(result.current.zoom).toBe(1.1);
    act(() => result.current.fit());
    expect(result.current.zoom).toBe(1);
    act(() => result.current.turn(1));
    act(() => result.current.turn(1));
    expect(result.current.page).toBe(2);
    act(() => result.current.goTo(1));
    expect(result.current.page).toBe(1);
  });
});
