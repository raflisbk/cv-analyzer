import { describe, expect, it } from "vitest";
import { readSource } from "../theme/css-blocks";

function mediaBlocks(css: string, query: string): string[] {
  const blocks: string[] = [];
  const opener = `@media ${query} {`;
  let from = css.indexOf(opener);
  while (from !== -1) {
    let depth = 1;
    let index = from + opener.length;
    const start = index;
    while (depth > 0 && index < css.length) {
      if (css[index] === "{") depth += 1;
      if (css[index] === "}") depth -= 1;
      index += 1;
    }
    blocks.push(css.slice(start, index - 1));
    from = css.indexOf(opener, index);
  }
  return blocks;
}

const outside = (css: string, query: string) =>
  mediaBlocks(css, query).reduce((rest, block) => rest.replace(block, ""), css);

const header = readSource("components/app-shell/app-header.module.css");
const account = readSource("components/app-shell/account-light.module.css");

describe("app header hover states", () => {
  it.each([
    ["app-header.module.css", header],
    ["account-light.module.css", account],
  ])("%s keeps every :hover rule under (hover: hover)", (_, css) => {
    expect(outside(css, "(hover: hover)")).not.toMatch(/:hover/);
  });

  it.each([
    ["app-header.module.css", header],
    ["account-light.module.css", account],
  ])("%s animates the hover controls only when motion is welcome", (_, css) => {
    const rest = outside(css, "(prefers-reduced-motion: no-preference)");
    for (const match of rest.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/transition:/.test(match[2])) continue;
      expect(match[1]).not.toMatch(
        /\.menu|\.avatarButton|\.logo|\.nav a|aria-haspopup/,
      );
    }
    expect(
      mediaBlocks(css, "(prefers-reduced-motion: no-preference)"),
    ).toHaveLength(1);
  });

  it("keeps every header press state under (hover: hover)", () => {
    expect(outside(header, "(hover: hover)")).not.toMatch(/:active/);
    const hover = mediaBlocks(header, "(hover: hover)").join("\n");
    expect(hover).toMatch(
      /\.logo:hover:active,\s*\.nav a:not\(\[aria-current="page"\]\):hover:active\s*\{[^}]*translate:\s*0 1px/,
    );
  });

  it("gives the hamburger and avatar a ringed chip with a bottom edge that presses 1px", () => {
    const hover = mediaBlocks(header, "(hover: hover)").join("\n");
    expect(hover).toMatch(
      /\.header \.menu:hover,\s*\.avatarButton:hover\s*\{[^}]*inset 0 0 0 2px var\(--text\),\s*inset 0 -4px var\(--text\)/,
    );
    expect(hover).toMatch(
      /\.header \.menu:hover:active,\s*\.avatarButton:hover:active\s*\{[^}]*translate:\s*0 1px[^}]*inset 0 -1px var\(--text\)/,
    );
  });

  it("fills only inactive nav pills on hover and leaves the active pill alone", () => {
    const hover = mediaBlocks(header, "(hover: hover)").join("\n");
    expect(hover).toMatch(
      /\.nav a:not\(\[aria-current="page"\]\):hover\s*\{[^}]*background:\s*var\(--nav-hover-bg[^}]*color:\s*var\(--text\)/,
    );
    expect(header).not.toMatch(/aria-current="page"\]:hover/);
  });

  it("rings the closed account trigger without changing its size", () => {
    const hover = mediaBlocks(account, "(hover: hover)").join("\n");
    expect(hover).toMatch(
      /button\[aria-haspopup="menu"\]\[aria-expanded="false"\]:hover\s*\{[^}]*0 0 0 2px var\(--sfg, var\(--text\)\)/,
    );
    expect(hover).not.toMatch(/(width|height|padding|margin)\s*:/);
  });

  it("never resizes header controls on hover", () => {
    const hover = mediaBlocks(header, "(hover: hover)").join("\n");
    expect(hover).not.toMatch(/(width|height|padding|margin|border-width)\s*:/);
  });
});
