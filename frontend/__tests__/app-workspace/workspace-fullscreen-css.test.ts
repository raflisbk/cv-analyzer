import { readFileSync } from "fs";
import path from "path";
import { expect, it } from "vitest";
import { parseRules } from "../theme/css-blocks";

function rule(file: string, selector: string) {
  const source = readFileSync(
    path.resolve(__dirname, "../../components/app-workspace", file),
    "utf8",
  );
  const found = parseRules(source).find((item) => item.selector === selector);
  return new Map(found?.declarations ?? []);
}

it("pins the workspace to the viewport without page scroll", () => {
  const page = rule("workspace-common.module.css", ".page");
  expect(page.get("position")).toBe("fixed");
  expect(page.get("inset")).toBe("0");
  expect(page.get("overflow")).toBe("hidden");
  expect(page.get("grid-template-rows")).toBe("var(--ws-bar) minmax(0, 1fr)");
});

it("lets only the desk scroll inside the editor", () => {
  expect(rule("workspace-editor.module.css", ".desk").get("overflow")).toBe(
    "auto",
  );
  expect(rule("workspace-editor.module.css", ".grid").get("min-height")).toBe(
    "0",
  );
});
