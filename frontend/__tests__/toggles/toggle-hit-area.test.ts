import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");
const coarseBlock = (css: string) =>
  /@media \(pointer: coarse\) \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? "";

const OUTWARD = "calc(var(--toggle-size, 36px) - 37.5px)";
const VERTICAL = "calc(var(--toggle-size, 36px) / 2 - 20px)";
const outward = (size: number) => -(size - 37.5);
const vertical = (size: number) => -(size / 2 - 20);
const INWARD = 2.5;

describe("toggle and help hit areas", () => {
  it("extends the theme toggle outward to the left and the language toggle to the right", () => {
    const theme = coarseBlock(
      read("components/toggles/theme-button.module.css"),
    );
    const language = coarseBlock(
      read("components/toggles/language-button.module.css"),
    );
    for (const block of [theme, language]) {
      expect(block).toMatch(/\.button::after/);
      expect(block).toContain(`top: ${VERTICAL};`);
      expect(block).toContain(`bottom: ${VERTICAL};`);
    }
    expect(theme).toContain(`left: ${OUTWARD};`);
    expect(theme).toContain(`right: -${INWARD}px;`);
    expect(language).toContain(`left: -${INWARD}px;`);
    expect(language).toContain(`right: ${OUTWARD};`);
  });

  for (const size of [30, 36]) {
    it(`makes a ${size}px toggle a 40px target that stays inside a 5px gap`, () => {
      expect(size + outward(size) + INWARD).toBe(40);
      expect(size + 2 * vertical(size)).toBe(40);
      expect(INWARD * 2).toBeLessThanOrEqual(5);
    });
  }

  it("grows the 26px help button to 40px only on coarse pointers", () => {
    const css = read("components/pathy/help.module.css");
    expect(css).not.toMatch(/^\.helpButton::after/m);
    expect(coarseBlock(css)).toMatch(
      /\.helpButton::after\s*\{[^}]*inset:\s*-8px/,
    );
  });
});
