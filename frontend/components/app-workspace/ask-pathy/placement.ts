export const POPOVER_WIDTH = 348;
export const POPOVER_HEIGHT = 360;
const GAP = 12;
const EDGE = 12;

export interface Viewport {
  width: number;
  height: number;
}

export interface PopoverPlacement {
  side: "below" | "above";
  left: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
  tailX: number;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

export function placePopover(
  rect: DOMRect,
  viewport: Viewport,
): PopoverPlacement {
  const left = clamp(
    rect.left,
    EDGE,
    Math.max(EDGE, viewport.width - POPOVER_WIDTH - EDGE),
  );
  const tailX = clamp(rect.left + 16 - left, 20, POPOVER_WIDTH - 32);
  const roomBelow = viewport.height - rect.bottom - GAP - EDGE;
  if (roomBelow >= POPOVER_HEIGHT || roomBelow >= rect.top - GAP - EDGE) {
    return {
      side: "below",
      left,
      top: rect.bottom + GAP,
      maxHeight: roomBelow,
      tailX,
    };
  }
  return {
    side: "above",
    left,
    bottom: viewport.height - rect.top + GAP,
    maxHeight: rect.top - GAP - EDGE,
    tailX,
  };
}

export function placePill(rect: DOMRect, viewport: Viewport) {
  return {
    left: clamp(rect.left + rect.width / 2, 80, viewport.width - 80),
    top: Math.max(56, rect.top - 8),
  };
}
