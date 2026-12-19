import { expect, it } from "vitest";
import { readSource } from "../theme/css-blocks";

const css = readSource("components/app-ui/pill.module.css");
const hoverBlock = /@media \(hover: hover\)\s*\{((?:[^{}]*\{[^}]*\})*)\s*\}/;

it("keeps every pill hover rule behind a hover-capable pointer", () => {
  expect(css.replace(hoverBlock, "")).not.toMatch(/:hover/);
});

it("keeps the white, ink and punk hover colours", () => {
  const block = hoverBlock.exec(css)?.[1] ?? "";
  expect(block).toMatch(/\.white:hover:not\(:disabled\)\s*\{/);
  expect(block).toMatch(/\.ink:hover:not\(:disabled\)\s*\{/);
  expect(block).toMatch(/\.punk:hover:not\(:disabled\)\s*\{/);
});

it("leaves focus-visible outside the hover query", () => {
  expect(css.replace(hoverBlock, "")).toMatch(/\.pill:focus-visible\s*\{/);
});
