import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { COLLAPSE_MS } from "@/components/app-shell/history/history-row";
import { mount, openMenu } from "./mount-row";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("HistoryRow link", () => {
  it("links to the chat and marks the active row", () => {
    mount({}, "", true);
    const link = screen.getByRole("link", { name: /Alpha/ });
    expect(link).toHaveAttribute("href", "/app/chat/a");
    expect(link).toHaveAttribute("aria-current", "page");
  });

  it("does not mark inactive rows as current", () => {
    mount();
    expect(screen.getByRole("link")).not.toHaveAttribute("aria-current");
  });

  it("shows a pinned mark for pinned chats", () => {
    mount({ pinned: true });
    expect(screen.getByRole("img", { name: "Pinned" })).toBeInTheDocument();
  });
});

describe("HistoryRow delete", () => {
  it("collapses for 300 ms before removing the row", () => {
    const { actions, item } = mount();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(screen.getByRole("listitem")).toHaveAttribute(
      "data-leaving",
      "true",
    );
    act(() => void vi.advanceTimersByTime(COLLAPSE_MS - 1));
    expect(actions.remove).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(1));
    expect(actions.remove).toHaveBeenCalledWith(item);
  });

  it("removes at once under reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { actions, item } = mount();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    act(() => void vi.advanceTimersByTime(0));
    expect(actions.remove).toHaveBeenCalledWith(item);
  });
});

describe("HistoryRow search", () => {
  it("highlights the match in the title", () => {
    mount({ title: "Interview prep" }, "view");
    expect(screen.getByText("view").tagName).toBe("MARK");
  });

  it("shows the highlighted snippet for a message match", () => {
    mount({ snippet: "Talk about the salary range" }, "salary");
    expect(screen.getByText("salary").tagName).toBe("MARK");
    expect(screen.getByText(/Talk about the/)).toBeInTheDocument();
  });

  it("starts a long snippet just before the match so it stays visible", () => {
    mount(
      { snippet: "A long opening sentence before we finally discuss salary" },
      "salary",
    );
    expect(screen.getByText(/^…/)).toHaveTextContent(
      "…e finally discuss salary",
    );
  });

  it("omits the snippet when the title matches", () => {
    mount({ title: "Salary talk", snippet: "salary again" }, "salary");
    expect(screen.queryByText(/again/)).not.toBeInTheDocument();
  });
});
