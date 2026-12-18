import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ChatLayout from "@/components/app-chat/chat-layout";

vi.mock("next/navigation", () => ({ usePathname: () => "/app" }));

afterEach(cleanup);

const css = readFileSync("components/app-chat/chat.module.css", "utf8");

function scrollOf(empty: boolean) {
  render(
    <ChatLayout empty={empty} bottom={<p>composer</p>} scrollSignature="">
      <p>body</p>
    </ChatLayout>,
  );
  return screen.getByText("body").parentElement?.parentElement as HTMLElement;
}

it("leaves the empty scroll padding to CSS so hydration cannot move the hero", () => {
  expect(scrollOf(true).style.paddingBottom).toBe("");
});

it("pads the conversation scroll by the measured composer height", () => {
  expect(scrollOf(false).style.paddingBottom).toBe("24px");
});

it("puts the empty-mode composer in flow below the scroll area", () => {
  const rule = css.match(/\.page\[data-empty="true"\] \.bottom\s*\{([^}]*)\}/);
  expect(rule?.[1]).toMatch(/position:\s*relative/);
  expect(rule?.[1]).toMatch(/order:\s*1/);
  expect(rule?.[1]).toMatch(/flex:\s*none/);
});

it("keeps the 24px composer clearance under the empty-mode scroll", () => {
  expect(css).toMatch(
    /\.page\[data-empty="true"\] \.scroll\s*\{\s*padding-bottom:\s*24px/,
  );
});
