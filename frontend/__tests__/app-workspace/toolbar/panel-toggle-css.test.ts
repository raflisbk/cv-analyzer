import { expect, it } from "vitest";
import { parseRules, readSource } from "../../theme/css-blocks";

const PHONE = "@media (max-width: 760px)";
const source = readSource(
  "components/app-workspace/toolbar/toolbar.module.css",
);

function panelRule(css: string) {
  const found = parseRules(css).find(
    (rule) => rule.selector === ".panelButton",
  );
  return new Map(found?.declarations ?? []);
}

it("pins the panel toggle at the toolbar end on phones with a 40 px target", () => {
  const phone = panelRule(source.slice(source.indexOf(PHONE)));
  expect(phone.get("position")).toBe("sticky");
  expect(phone.get("right")).toBe("0");
  expect(phone.get("min-height")).toBe("40px");
  expect(Number(phone.get("z-index"))).toBeGreaterThan(0);
});

it("leaves the desktop panel toggle in normal flow", () => {
  const desktop = panelRule(source.slice(0, source.indexOf(PHONE)));
  expect(desktop.get("position")).toBeUndefined();
  expect(desktop.get("min-height")).toBe("32px");
});
