import { expect, it } from "vitest";
import { parseRules, readSource } from "../theme/css-blocks";

function phoneRules(file: string) {
  const css = readSource(file);
  const start = css.lastIndexOf("@media (max-width: 860px)");
  expect(start).toBeGreaterThan(-1);
  return parseRules(css.slice(start));
}

function paddingBottom(file: string, selector: string) {
  const rule = phoneRules(file).find((entry) =>
    entry.selector.split(",").some((part) => part.trim().endsWith(selector)),
  );
  return Object.fromEntries(rule?.declarations ?? [])["padding-bottom"];
}

it("clears the help fab under the report view scroller up to 860px", () => {
  expect(
    paddingBottom(
      "components/app-workspace/workspace-common.module.css",
      ".scroll",
    ),
  ).toBe("var(--app-fab-clearance)");
});

it.each([".desk", ".panelSlot"])(
  "clears the help fab under the editor and pdf %s up to 860px",
  (selector) => {
    expect(
      paddingBottom(
        "components/app-workspace/workspace-editor.module.css",
        selector,
      ),
    ).toBe("var(--app-fab-clearance)");
  },
);
