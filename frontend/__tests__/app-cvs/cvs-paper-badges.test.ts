import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";
import { parseRules, readSource } from "../theme/css-blocks";

const paper = readSource("components/app-cvs/cvs-paper.module.css");
const globals = readSource("app/globals.css");

function globalToken(scope: RegExp, name: string): string {
  const block = globals.match(scope)?.[0] ?? "";
  return block.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1] ?? "";
}

const lightRoot = /:root \{[^}]*--accent-red-deep[^}]*\}/;
const darkRoot = /\[data-theme="dark"\] \{[^}]*--accent-red-deep[^}]*\}/;

function phoneRule(selector: string): string {
  const phone = paper.slice(paper.lastIndexOf("@media (max-width: 720px)"));
  const rule = parseRules(phone).find((entry) =>
    entry.selector.endsWith(selector),
  );
  return rule
    ? rule.declarations.map(([name, value]) => `${name}:${value}`).join(";")
    : "";
}

describe("failed paper pill", () => {
  it("fills with the deep accent red", () => {
    expect(paper).toMatch(
      /\.pillFail\s*\{\s*background:\s*var\(--accent-deep\);\s*color:\s*var\(--on-accent\);/,
    );
  });

  it.each([
    ["light", lightRoot],
    ["dark", darkRoot],
  ])("passes AA for its label in %s theme", (_theme, scope) => {
    const fill = globalToken(scope, "accent-red-deep");
    const label = globalToken(scope, "surface");
    expect(contrastRatio(label, fill)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("phone status pill", () => {
  it("sits below the corner menu button so the kebab never covers it", () => {
    const menu = readSource("components/app-cvs/menu/cv-menu.module.css");
    const corner = parseRules(menu).find((rule) => rule.selector === ".corner");
    const value = (name: string) =>
      parseFloat(
        corner?.declarations.find(([key]) => key === name)?.[1] ?? "NaN",
      );
    const cardPadding = 8;
    const kebabBottomInPaper = value("top") + value("height") - cardPadding;
    const pillTop = parseFloat(
      phoneRule(".pill").match(/top:(\d+)px/)?.[1] ?? "0",
    );
    expect(pillTop).toBeGreaterThan(kebabBottomInPaper);
  });
});
