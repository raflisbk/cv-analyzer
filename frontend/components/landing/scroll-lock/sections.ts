export type Block = { id: string; top: number; bottom: number };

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
  const frame = section.closest(".pin-spacer") ?? section;
  const rect = frame.getBoundingClientRect();
  return {
    id,
    top: Math.round(rect.top + window.scrollY),
    bottom: Math.round(rect.bottom + window.scrollY),
  };
}

export function collectBlocks(): Block[] {
  const blocks = SECTION_IDS.map(measure).filter(
    (block): block is Block => block !== null,
  );
  blocks.sort((a, b) => a.top - b.top);
  if (blocks.length > 0 && blocks[0].id === "hero") {
    blocks[0].top = 0;
  }
  return blocks;
}

export function blockById(blocks: Block[], id: string) {
  return blocks.find((block) => block.id === id);
}
