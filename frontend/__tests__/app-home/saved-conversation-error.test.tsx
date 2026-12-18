import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SavedConversationError from "@/components/app-home/saved-conversation-error";
import { withLocale } from "../i18n/with-locale";

afterEach(cleanup);

const css = readFileSync(
  "components/app-home/saved-conversation-error.module.css",
  "utf8",
);

it("shows the load error as a titled card with an alert", () => {
  render(withLocale(<SavedConversationError onRetry={() => {}} />));
  expect(
    screen.getByRole("heading", {
      level: 2,
      name: "Could not load this conversation.",
    }),
  ).toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent(
    "Check your connection, then try again.",
  );
});

it("retries the load when the button is pressed", () => {
  const onRetry = vi.fn();
  render(withLocale(<SavedConversationError onRetry={onRetry} />));
  const retry = screen.getByRole("button", { name: "Try again" });
  expect(retry).toHaveAttribute("type", "button");
  fireEvent.click(retry);
  expect(onRetry).toHaveBeenCalledTimes(1);
});

it("speaks Indonesian when the locale is id", () => {
  render(withLocale(<SavedConversationError onRetry={() => {}} />, "id"));
  expect(
    screen.getByRole("heading", { name: "Percakapan ini belum bisa dimuat." }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Coba lagi" })).toBeInTheDocument();
});

it("gives the retry button a 44px hit area on coarse pointers", () => {
  const coarse = css.match(/@media \(pointer: coarse\)\s*\{([\s\S]*?)\n\}/);
  expect(coarse?.[1]).toMatch(/\.retry\s*\{\s*min-height:\s*44px/);
});

it("keeps hover inside the hover media query", () => {
  const outside = css.replace(/@media[^{]*\{[\s\S]*?\n\}/g, "");
  expect(outside).not.toMatch(/:hover/);
});
