import { ENTRANCE_PIN_MAX_VIEWPORTS } from "./thresholds";

export type Block = {
  id: string;
  top: number;
  bottom: number;
  scrolls: boolean;
};

const SECTION_IDS = [
  "hero",
  "products",
  "report",
  "features",
  "how",
  "inside",
  "faq",
  "start",
  "footer",
];

export function layoutTop(element: HTMLElement) {
  let top = 0;
  for (
    let node: HTMLElement | null = element;
    node;
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null
  ) {
    top += node.offsetTop;
  }
  return top;
}

function measure(id: string): Block | null {
  const section = document.getElementById(id);
  if (!section) {
    return null;
  }
  const spacer = section.closest<HTMLElement>(".pin-spacer");
  const outer = spacer ?? section;
  const top = layoutTop(outer);
  const pinSpan = spacer ? outer.offsetHeight - section.offsetHeight : 0;
  return {
    id,
    top,
    bottom: top + outer.offsetHeight,
    scrolls:
      !spacer || pinSpan > ENTRANCE_PIN_MAX_VIEWPORTS * window.innerHeight,
  };
}

export function collectBlocks(): Block[] {
  const blocks = SECTION_IDS.map(measure).filter(
    (block): block is Block => block !== null,
  );
  blocks.sort((a, b) => a.top - b.top);
  blocks.forEach((block, index) => {
    const next = blocks[index + 1];
    if (next) {
      block.bottom = Math.min(block.bottom, next.top);
    }
  });
  if (blocks.length > 0 && blocks[0].id === "hero") {
    blocks[0].top = 0;
  }
  return blocks;
}

export function blockById(blocks: Block[], id: string) {
  return blocks.find((block) => block.id === id);
}
