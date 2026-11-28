import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { mount, openMenu } from "./mount-row";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("HistoryRow menu", () => {
  it("opens a labelled menu with focus on the first item", () => {
    mount();
    openMenu();
    expect(screen.getByRole("menu", { name: "Chat menu" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
  });

  it("moves focus with the arrow keys and wraps around", () => {
    mount();
    openMenu();
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Pin" })).toHaveFocus();
    fireEvent.keyDown(menu, { key: "End" });
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveFocus();
  });

  it("closes on Escape, returns focus and keeps the drawer open", () => {
    mount();
    openMenu();
    const reachedDocument = vi.fn();
    document.addEventListener("keydown", reachedDocument);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    document.removeEventListener("keydown", reachedDocument);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Chat menu" })).toHaveFocus();
    expect(reachedDocument).not.toHaveBeenCalled();
  });

  it("closes when pressing outside", () => {
    mount();
    openMenu();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("pins an unpinned chat", () => {
    const { actions } = mount();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Pin" }));
    expect(actions.pin).toHaveBeenCalledWith("a", true);
  });

  it("offers to unpin a pinned chat", () => {
    const { actions } = mount({ pinned: true });
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Unpin" }));
    expect(actions.pin).toHaveBeenCalledWith("a", false);
  });
});
