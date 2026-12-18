import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const tokens = readFileSync("app/app/app-tokens.css", "utf8");
const shell = readFileSync("components/app-shell/app-shell.module.css", "utf8");
const genie = readFileSync("components/pathy/genie/genie.module.css", "utf8");

it("sizes the fab clearance from the genie button and its bottom offset", () => {
  expect(genie).toMatch(/\.button\s*\{[^}]*height:\s*48px/);
  expect(genie).toMatch(/bottom:[^;]*max\(16px, env\(safe-area-inset-bottom/);
  expect(tokens).toMatch(
    /--app-fab-clearance:\s*calc\(\s*max\(16px, env\(safe-area-inset-bottom, 0px\)\) \+ 48px\s*\)/,
  );
});

it("reserves the clearance under app content up to 860px, except on chat routes", () => {
  const block = /@media \(max-width: 860px\) \{([\s\S]*?)\n\}/.exec(shell)?.[1];
  expect(block).toMatch(
    /\.app:not\(\[data-chat="true"\]\) \.main\s*\{[^}]*padding-bottom:\s*var\(--app-fab-clearance\)/,
  );
});
