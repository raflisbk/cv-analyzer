import { describe, expect, it } from "vitest";
import { parseRules, readSource } from "../theme/css-blocks";

const css = readSource("components/app-cvs/cvs-toolbar.module.css");
const phone = parseRules(
  css.slice(css.lastIndexOf("@media (max-width: 720px)")),
);

function declarations(selector: string): Record<string, string> {
  const rule = phone.find((entry) => entry.selector.endsWith(selector));
  return Object.fromEntries(rule?.declarations ?? []);
}

describe("phone CV toolbar", () => {
  it("breaks the tools into a second row after search and the view switch", () => {
    expect(declarations(".tools").display).toBe("contents");
    expect(declarations(".bar::after")).toMatchObject({
      order: "1",
      "flex-basis": "100%",
    });
  });

  it("puts the sort select and upload on the second row with the select growing", () => {
    expect(declarations(".select")).toMatchObject({
      order: "2",
      flex: "1 1 0",
      "min-width": "0",
    });
    expect(declarations(".upload").order).toBe("2");
  });

  it("moves keyboard focus in the visual row order instead of the DOM order", () => {
    expect(declarations(".bar")["reading-flow"]).toBe("flex-visual");
  });

  it("keeps the desktop toolbar in DOM order", () => {
    const desktop = parseRules(
      css.slice(0, css.lastIndexOf("@media (max-width: 720px)")),
    );
    expect(
      desktop.some((rule) =>
        rule.declarations.some(([name]) => name === "reading-flow"),
      ),
    ).toBe(false);
  });
});
