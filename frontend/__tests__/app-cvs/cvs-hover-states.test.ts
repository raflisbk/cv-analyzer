import { describe, expect, it } from "vitest";
import { readSource } from "../theme/css-blocks";

const stylesheets = [
  "components/app-cvs/menu/cv-menu.module.css",
  "components/app-cvs/menu/cv-dialog.module.css",
  "components/app-cvs/cv-actions.module.css",
  "components/app-cvs/cv-card.module.css",
  "components/app-cvs/cvs-toolbar.module.css",
  "components/app-cvs/cvs.module.css",
  "components/app-cvs/cvs-empty.module.css",
  "components/app-cvs/cvs-empty-pathy.module.css",
  "components/app-cvs/cvs-empty-orbit.module.css",
  "components/app-cvs/cvs-error.module.css",
  "components/app-cvs/cvs-paper.module.css",
];

function hoverMediaBlocks(css: string): string[] {
  const blocks: string[] = [];
  for (const match of css.matchAll(/@media \(hover: hover\)[^{]*\{/g)) {
    let depth = 1;
    let index = (match.index ?? 0) + match[0].length;
    const start = index;
    while (depth > 0 && index < css.length) {
      if (css[index] === "{") depth += 1;
      if (css[index] === "}") depth -= 1;
      index += 1;
    }
    blocks.push(css.slice(start, index - 1));
  }
  return blocks;
}

function outsideHoverMedia(css: string): string {
  return hoverMediaBlocks(css).reduce(
    (rest, block) => rest.replace(block, ""),
    css,
  );
}

describe("cvs hover states", () => {
  it.each(stylesheets)(
    "%s keeps every :hover rule under (hover: hover)",
    (file) => {
      expect(outsideHoverMedia(readSource(file))).not.toMatch(/:hover/);
    },
  );

  it("gives the kebab a hover state of its own, separate from the open state", () => {
    const css = readSource("components/app-cvs/menu/cv-menu.module.css");
    const hover = hoverMediaBlocks(css).join("\n");
    expect(hover).toMatch(/\.kebab:hover:not\(\[aria-expanded="true"\]\)\s*\{/);
    expect(outsideHoverMedia(css)).toMatch(
      /\n\.kebab\[aria-expanded="true"\]\s*\{/,
    );
    expect(hover).not.toMatch(/\.kebab:hover[^{]*\{[^}]*surface-tint/);
  });
});
