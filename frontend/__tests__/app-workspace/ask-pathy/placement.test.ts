import { describe, expect, it } from "vitest";
import {
  placePill,
  placePopover,
  POPOVER_WIDTH,
} from "@/components/app-workspace/ask-pathy/placement";

const viewport = { width: 1280, height: 720 };

describe("ask pathy placement", () => {
  it("opens below the selection when there is room", () => {
    const rect = DOMRect.fromRect({ x: 200, y: 100, width: 120, height: 20 });
    const place = placePopover(rect, viewport);
    expect(place.side).toBe("below");
    expect(place.top).toBe(132);
    expect(place.left).toBe(200);
  });

  it("flips above the selection without covering it when the bottom is tight", () => {
    const rect = DOMRect.fromRect({ x: 200, y: 600, width: 120, height: 20 });
    const place = placePopover(rect, viewport);
    expect(place.side).toBe("above");
    expect(viewport.height - (place.bottom ?? 0)).toBeLessThanOrEqual(rect.top);
    expect(place.maxHeight).toBe(rect.top - 24);
  });

  it("keeps the popover inside the viewport horizontally", () => {
    const rect = DOMRect.fromRect({ x: 1250, y: 100, width: 20, height: 20 });
    const place = placePopover(rect, viewport);
    expect(place.left + POPOVER_WIDTH).toBeLessThanOrEqual(viewport.width);
  });

  it("centres the pill above the selection", () => {
    const rect = DOMRect.fromRect({ x: 200, y: 300, width: 100, height: 20 });
    expect(placePill(rect, viewport)).toEqual({ left: 250, top: 292 });
  });
});
