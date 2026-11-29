import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(`components/landing/${path}`, "utf8");

const SCREEN_SECTIONS = [
  "sections/products/products-section.tsx",
  "sections/report/report-section.tsx",
  "sections/features/features-section.tsx",
  "sections/faq/faq-section.tsx",
];

const PINNED_SECTIONS = SCREEN_SECTIONS.slice(0, 3);

describe("one screen per section", () => {
  it("sizes the shared screen class to the viewport on desktop", () => {
    const base = read("sections/section.module.css");
    const rule = base.match(
      /@media \(min-width: 861px\)\s*\{\s*\.screen\s*\{([^}]*)\}/,
    );
    expect(rule?.[1]).toMatch(/height:\s*100svh/);
    expect(rule?.[1]).toMatch(/min-height:\s*\d+px/);
    expect(rule?.[1]).toMatch(/72px/);
  });

  it.each(SCREEN_SECTIONS)("applies the screen class in %s", (path) => {
    expect(read(path)).toMatch(/\$\{base\.screen\}/);
  });

  it.each(PINNED_SECTIONS)("pins %s flush with the viewport top", (path) => {
    expect(read(path)).toMatch(/undefined,\s*undefined,\s*true,\s*0\b/);
  });

  it("makes the desktop hero one viewport including the announcement chrome", () => {
    const hero = read("hero/hero.module.css");
    expect(hero).toMatch(/height:\s*100svh/);
    expect(hero).toMatch(/var\(--hero-chrome, 0px\)/);
  });

  it("sizes the call to action from the measured footer height", () => {
    const cta = read("sections/cta/cta.module.css");
    expect(cta).toMatch(/100svh - var\(--footer-height/);
  });

  it("does not reintroduce an open app entry in the dictionaries", () => {
    const id = readFileSync("lib/i18n/dictionaries/id.ts", "utf8");
    const en = readFileSync("lib/i18n/dictionaries/en.ts", "utf8");
    expect(id).not.toMatch(/openApp/);
    expect(en).not.toMatch(/openApp/);
  });
});
