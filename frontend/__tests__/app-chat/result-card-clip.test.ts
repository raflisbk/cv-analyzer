import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const css = readFileSync("components/app-chat/result-card.module.css", "utf8");
const rule = (selector: string) =>
  css.match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`))?.[1] ?? "";

it("leaves room under the action row for the 3px lip shadow", () => {
  expect(rule("\\.inner")).toMatch(/overflow:\s*hidden/);
  expect(rule("\\.actions")).toMatch(/padding-bottom:\s*([3-9]|\d{2,})px/);
});

it("gives both action buttons the same 3px lip", () => {
  expect(rule("\\}\\n\\.report")).toMatch(/box-shadow:\s*0 3px 0/);
  expect(rule("\\}\\n\\.secondary")).toMatch(/box-shadow:\s*0 3px 0/);
});
