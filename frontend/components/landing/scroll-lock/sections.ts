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

function measure(id: string): Block | null {
  const section = document.getElementById(id);
  if (!section) {
    return null;
  }
  const spacer = section.closest(".pin-spacer");
  const rect = (spacer ?? section).getBoundingClientRect();
  const pinSpan = spacer
    ? rect.height - section.getBoundingClientRect().height
    : 0;
  return {
    id,
    top: Math.round(rect.top + window.scrollY),
    bottom: Math.round(rect.bottom + window.scrollY),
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
