import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";
import { customProperties, parseRules, readSource } from "../theme/css-blocks";

const rules = parseRules(readSource("components/app-ui/tokens.module.css"));
const light = customProperties(rules, /^\.tokens$/);
const dark = {
  ...Object.fromEntries(light),
  ...Object.fromEntries(customProperties(rules, /data-theme="dark"/)),
};
const navPill = readSource("components/app-ui/nav-pill.module.css");

describe("nav pill attention value", () => {
  it("reads the attention token instead of the brand red", () => {
    expect(navPill).toMatch(
      /\.attention\s*\{\s*color:\s*var\(--ui-attention\);/,
    );
  });

  it.each(["--ui-blush", "--ui-indicator"])(
    "passes AA on %s in light theme",
    (background) => {
      const ratio = contrastRatio(
        light.get("--ui-attention") ?? "",
        light.get(background) ?? "",
      );
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(["--ui-blush", "--ui-indicator"])(
    "passes AA on %s in dark theme",
    (background) => {
      const ratio = contrastRatio(dark["--ui-attention"], dark[background]);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    },
  );
});

describe("vertical nav pill item", () => {
  it("wraps the value onto its own line instead of overlapping the label", () => {
    const item = navPill.match(/\.vertical \.item\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(item).toMatch(/flex-wrap:\s*wrap/);
    expect(item).toMatch(/justify-content:\s*space-between/);
    expect(item).toMatch(/white-space:\s*normal/);
    expect(navPill).toMatch(
      /\.vertical \.value\s*\{[^}]*white-space:\s*nowrap/,
    );
  });

  it("keeps its hover colour behind a hover-capable pointer", () => {
    const outside = navPill.replace(
      /@media \(hover: hover\)\s*\{[^}]*\}\s*\}/g,
      "",
    );
    expect(outside).not.toMatch(/:hover/);
    expect(navPill).toMatch(/@media \(hover: hover\)\s*\{\s*\.item:hover/);
  });
});
