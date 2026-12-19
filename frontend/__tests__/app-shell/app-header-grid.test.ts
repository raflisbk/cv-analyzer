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
    expect(phone).toEqual(["menu", "nav", "avatar"]);
  });

  it("shows the avatar and hides the toggles on phones only", () => {
    const tablet = css.slice(
      css.indexOf("@media (max-width: 860px)"),
      css.indexOf("@media (max-width: 560px)"),
    );
    const phone = css.slice(css.indexOf("@media (max-width: 560px)"));
    expect(tablet).toMatch(/\.avatarButton\s*\{[^}]*display:\s*grid/);
    expect(tablet).toMatch(/\.toggles\s*\{[^}]*display:\s*block/);
    expect(phone).toMatch(/\.toggles\s*\{[^}]*display:\s*none/);
    expect(phone).not.toMatch(/\.avatarButton\s*\{[^}]*display:\s*none/);
  });

  it("sizes the phone nav links and their indicator from one shared width", () => {
    const phone = css.slice(css.indexOf("@media (max-width: 560px)"));
    expect(phone).toMatch(/--nav-link:\s*clamp\(54px,[^;]*73px\)/);
    expect(phone).toMatch(/\.nav a\s*\{[^}]*width:\s*var\(--nav-link\)/);
    expect(phone).toMatch(
      /\.indicator\s*\{[^}]*left:\s*calc\(4px \+ var\(--nav-index\) \* var\(--nav-link\)\)/,
    );
  });
});
