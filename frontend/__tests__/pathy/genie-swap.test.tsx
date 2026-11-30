import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { withLocale } from "../i18n/with-locale";
import { stubReducedMotion } from "../i18n/reduced-motion";
import PathyGenie from "@/components/pathy/genie/pathy-genie";
import { GENIE_CLOSE_MS } from "@/hooks/use-pathy-genie";

vi.mock("next/navigation", () => ({
  usePathname: () => "/app",
  useRouter: () => ({ push: vi.fn() }),
}));

const BUTTON = { name: "Open Pathy's help" };
const FIGURE = { name: "Close Pathy" };
const CLOSE_X = { name: "Close Pathy's help" };

function openGenie() {
  fireEvent.click(screen.getByRole("button", BUTTON));
}

function settle(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  render(withLocale(<PathyGenie />, "en"));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Pathy genie swap", () => {
  it("shows only the question button at rest", () => {
    expect(screen.getByRole("button", BUTTON)).toBeInTheDocument();
    expect(screen.queryByRole("button", FIGURE)).not.toBeInTheDocument();
  });
  it("replaces the button with the figure while open", () => {
    openGenie();
    expect(screen.queryByRole("button", BUTTON)).not.toBeInTheDocument();
    expect(screen.getByRole("button", FIGURE)).toBeInTheDocument();
  });
  it("moves focus to the figure on open", () => {
    openGenie();
    expect(screen.getByRole("button", FIGURE)).toHaveFocus();
  });
  it.each([
    ["the figure", () => fireEvent.click(screen.getByRole("button", FIGURE))],
    ["Escape", () => fireEvent.keyDown(document, { key: "Escape" })],
    ["the X", () => fireEvent.click(screen.getByRole("button", CLOSE_X))],
  ])("brings the button back and refocuses it after %s", (_name, dismiss) => {
    openGenie();
    dismiss();
    settle(GENIE_CLOSE_MS + 10);
    const button = screen.getByRole("button", BUTTON);
    expect(button).toHaveFocus();
    expect(screen.queryByRole("button", FIGURE)).not.toBeInTheDocument();
  });
  it("returns the button as soon as the reverse starts", () => {
    openGenie();
    fireEvent.click(screen.getByRole("button", FIGURE));
    expect(screen.getByRole("button", BUTTON)).toHaveFocus();
  });
});

describe("Pathy genie smoke", () => {
  it("is unmounted at rest", () => {
    expect(document.querySelector("[aria-hidden='true']")).toBeNull();
  });
  it("plays on open and unmounts when the animation is over", () => {
    openGenie();
    expect(document.querySelector("[aria-hidden='true']")).not.toBeNull();
    settle(2000);
    expect(document.querySelector("[aria-hidden='true']")).toBeNull();
  });
  it("plays the reverse on close and is gone afterwards", () => {
    openGenie();
    settle(2000);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(
      document.querySelector("[data-phase='closing'][aria-hidden='true']"),
    ).not.toBeNull();
    settle(GENIE_CLOSE_MS + 10);
    expect(document.querySelector("[aria-hidden='true']")).toBeNull();
  });
});

describe("Pathy genie reduced motion", () => {
  it("swaps instantly without smoke", () => {
    cleanup();
    stubReducedMotion();
    render(withLocale(<PathyGenie />, "en"));
    openGenie();
    expect(screen.getByRole("button", FIGURE)).toHaveFocus();
    expect(document.querySelector("[aria-hidden='true']")).toBeNull();
    fireEvent.click(screen.getByRole("button", FIGURE));
    expect(screen.getByRole("button", BUTTON)).toHaveFocus();
    expect(screen.queryByRole("button", FIGURE)).not.toBeInTheDocument();
  });
});
