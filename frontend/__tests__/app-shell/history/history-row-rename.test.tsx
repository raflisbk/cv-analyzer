import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import { mount, startRename } from "./mount-row";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("HistoryRow rename", () => {
  it("selects the current title and saves the trimmed value on Enter", () => {
    const { actions } = mount();
    const input = startRename();
    expect(input.value).toBe("Alpha");
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe(5);
    fireEvent.change(input, { target: { value: "  Beta  " } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(actions.rename).toHaveBeenCalledWith("a", "Beta");
    expect(screen.getByRole("link")).toBeInTheDocument();
  });

  it("cancels on Escape without closing the drawer", () => {
    const { actions } = mount();
    const input = startRename();
    const reachedDocument = vi.fn();
    document.addEventListener("keydown", reachedDocument);
    fireEvent.change(input, { target: { value: "Beta" } });
    fireEvent.keyDown(input, { key: "Escape" });
    document.removeEventListener("keydown", reachedDocument);
    expect(actions.rename).not.toHaveBeenCalled();
    expect(reachedDocument).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: /Alpha/ })).toBeInTheDocument();
  });

  it("saves on blur", () => {
    const { actions } = mount();
    const input = startRename();
    fireEvent.change(input, { target: { value: "Gamma" } });
    fireEvent.blur(input);
    expect(actions.rename).toHaveBeenCalledWith("a", "Gamma");
  });

  it("reverts an empty title", () => {
    const { actions } = mount();
    const input = startRename();
    fireEvent.change(input, { target: { value: "   " } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(actions.rename).not.toHaveBeenCalled();
    expect(screen.getByRole("link", { name: /Alpha/ })).toBeInTheDocument();
  });

  it("does not save an unchanged title", () => {
    const { actions } = mount();
    const input = startRename();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(actions.rename).not.toHaveBeenCalled();
  });

  it("limits the title to 120 characters", () => {
    mount();
    expect(startRename()).toHaveAttribute("maxlength", "120");
  });
});
