import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("components/app-shell/app-header.module.css", "utf8");

function templates() {
  return [...css.matchAll(/grid-template-areas:\s*"([^"]+)"/g)].map((match) =>
    match[1].split(/\s+/),
  );
}

describe("app header grid", () => {
  it("places every header item by a named area instead of auto-placement", () => {
    expect(css).not.toMatch(/grid-column/);
    for (const item of ["menu", "logo", "nav", "account", "toggles"]) {
      expect(css).toMatch(new RegExp(`\\.${item}\\s*\\{[^}]*grid-area:`));
    }
    expect(css).toMatch(/\.avatarButton\s*\{[^}]*grid-area:\s*avatar/);
  });

  it("keeps the tablet header on one row with toggles and avatar after the nav", () => {
    const [desktop, tablet, phone] = templates();
    expect(desktop).toEqual(["menu", "logo", ".", "nav", ".", "account"]);
    expect(tablet).toEqual(["menu", ".", "nav", "toggles", "avatar"]);
    expect(phone).toEqual(["menu", ".", "nav", "toggles"]);
  });
});
