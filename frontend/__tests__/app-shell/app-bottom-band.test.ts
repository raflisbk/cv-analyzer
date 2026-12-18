import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const globals = readFileSync("app/globals.css", "utf8");
const tokens = readFileSync("app/app/app-tokens.css", "utf8");
const shell = readFileSync("components/app-shell/app-shell.module.css", "utf8");

it("keeps the landing ticker padding off app pages", () => {
  const padded = [
    ...globals.matchAll(/([^{}]+)\{[^}]*padding-bottom:\s*max\(36px/g),
  ];
  expect(padded).toHaveLength(1);
  expect(padded[0][1].trim()).toBe("body:not(:has(.app-root))");
});

it("keeps the bottom safe-area inset inside the app shell", () => {
  expect(tokens).toMatch(
    /--app-gutter-bottom:\s*max\(8px, env\(safe-area-inset-bottom, 0px\)\)/,
  );
  expect(shell).toMatch(/\.app\s*\{[^}]*var\(--app-gutter-bottom\)/);
});
