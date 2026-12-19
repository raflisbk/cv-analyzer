import { describe, expect, it } from "vitest";
import { customProperties, parseRules, readSource } from "../theme/css-blocks";

const css = readSource("components/app-shell/upload-cv-button.module.css");
const rules = parseRules(css);
const tokens = customProperties(rules, /^\.button$/);

function luminance(hex: string): number {
  const channels = hex
    .replace("#", "")
    .match(/../g)!
    .map((pair) => parseInt(pair, 16) / 255)
    .map((value) =>
      value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
    );
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}

function declarations(selector: string) {
  const rule = rules.find((entry) => entry.selector === selector);
  return Object.fromEntries(rule?.declarations ?? []);
}

function mediaBlocks(): { query: string; body: string }[] {
  return [...css.matchAll(/@media ([^{]+)\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].map(
    (match) => ({ query: match[1].trim(), body: match[2] }),
  );
}

function hoverRules() {
  return mediaBlocks()
    .filter((block) => block.query.includes("(hover: hover)"))
    .flatMap((block) => parseRules(block.body));
}

describe("upload CV button style", () => {
  it("fills the pill with the deep red", () => {
    expect(tokens.get("--upload-fill")).toBe("#b81d00");
    expect(declarations(".button")).toMatchObject({
      background: "var(--upload-fill)",
      color: "var(--upload-text)",
      "border-radius": "999px",
    });
  });

  it("keeps the text on the fill and on the hover fill at AA contrast", () => {
    const text = tokens.get("--upload-text")!;
    expect(contrast(text, tokens.get("--upload-fill")!)).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(
      contrast(text, tokens.get("--upload-fill-hover")!),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("only lifts and darkens on hover inside the hover media query", () => {
    const outside = mediaBlocks()
      .filter((block) => block.query.includes("(hover: hover)"))
      .reduce((rest, block) => rest.replace(block.body, ""), css);
    expect(outside).not.toMatch(/\.button:hover/);
    const hover = hoverRules().filter(
      (rule) => rule.selector === ".button:hover:not(:disabled)",
    );
    expect(
      Object.fromEntries(hover.flatMap((rule) => rule.declarations)),
    ).toMatchObject({
      background: "var(--upload-fill-hover)",
      translate: "0 -2px",
    });
  });

  it("moves the button only when motion is allowed", () => {
    const motion = mediaBlocks()
      .filter((block) =>
        block.query.includes("prefers-reduced-motion: no-preference"),
      )
      .flatMap((block) => parseRules(block.body));
    const moving = rules.filter((rule) =>
      rule.declarations.some(([name]) => name === "translate"),
    );
    for (const rule of moving) {
      expect(motion).toContainEqual(rule);
    }
  });

  it("dims the uploading state without a lift", () => {
    const disabled = declarations(".button:disabled");
    expect(disabled.opacity).toBe("0.55");
    expect(disabled.translate).toBeUndefined();
    const moving = rules.filter((rule) =>
      rule.declarations.some(([name]) => name === "translate"),
    );
    expect(moving.length).toBeGreaterThan(0);
    for (const rule of moving) {
      expect(rule.selector).toContain(":not(:disabled)");
    }
  });

  it("keeps the pill shape and an ink ring on keyboard focus", () => {
    expect(declarations(".button:focus-visible:not(:disabled)")).toMatchObject({
      outline: "3px solid var(--app-ink)",
      "border-radius": "999px",
    });
  });

  it("rings the button on the dark surface", () => {
    const dark = customProperties(rules, /data-theme="dark"/);
    expect(dark.get("--upload-ring")).toBe("0 0 0 1.5px #ff8a7355");
  });
});
