import { EDGE_EPSILON } from "./thresholds";
import type { Block } from "./sections";

export type Direction = 1 | -1;

export type Plan =
  | { kind: "move"; to: number }
  | { kind: "inside"; limit: number }
  | { kind: "none" };

export type Viewport = { height: number; maxScroll: number };

export function currentIndex(blocks: Block[], y: number) {
  let index = 0;
  blocks.forEach((block, i) => {
    if (block.top <= y + EDGE_EPSILON) {
      index = i;
    }
  });
  return index;
}

export function isTall(block: Block, viewportHeight: number) {
  return (
    block.scrolls && block.bottom - block.top > viewportHeight + EDGE_EPSILON
  );
}

function landingFor(block: Block, viewport: Viewport, direction: Direction) {
  const rest =
    direction < 0 && isTall(block, viewport.height)
      ? block.bottom - viewport.height
      : block.top;
  return Math.max(0, Math.min(rest, viewport.maxScroll));
}

export function planScroll(
  blocks: Block[],
  y: number,
  viewport: Viewport,
  direction: Direction,
): Plan {
  if (blocks.length === 0) {
    return { kind: "none" };
  }
  const index = currentIndex(blocks, y);
  const block = blocks[index];
  if (isTall(block, viewport.height)) {
    const limit = direction > 0 ? block.bottom - viewport.height : block.top;
    if (direction * (limit - y) > EDGE_EPSILON) {
      return { kind: "inside", limit };
    }
  } else if (direction < 0 && y - block.top > EDGE_EPSILON) {
    return { kind: "move", to: block.top };
  }
  const neighbour = blocks[index + direction];
  if (!neighbour) {
    return { kind: "none" };
  }
  const to = landingFor(neighbour, viewport, direction);
  return Math.abs(to - y) <= EDGE_EPSILON
    ? { kind: "none" }
    : { kind: "move", to };
}
