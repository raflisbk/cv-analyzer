import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = readFileSync("components/app-chat/result-body.module.css", "utf8");
const tsx = readFileSync("components/app-chat/result-body.tsx", "utf8");
const rule = (selector: string) =>
  css.match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`))?.[1] ?? "";

it("sizes the score label column to its longest label", () => {
  expect(rule("\\.summary dl")).toMatch(
    /grid-template-columns:\s*max-content 1fr/,
  );
});

it("lines every dimension row up on the shared label column", () => {
  expect(rule("\\.summary dl > div")).toMatch(/grid-column:\s*1 \/ -1/);
  expect(rule("\\.summary dl > div")).toMatch(
    /grid-template-columns:\s*subgrid/,
  );
});

it("applies the label column override to the score summary", () => {
  expect(tsx).toMatch(/bodyStyles\.summary/);
});
