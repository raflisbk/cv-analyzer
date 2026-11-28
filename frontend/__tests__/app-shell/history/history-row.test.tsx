import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import HistoryRow, {
  COLLAPSE_MS,
  type RowActions,
} from "@/components/app-shell/history/history-row";
import { withLocale } from "../../i18n/with-locale";
import { conversation } from "./conversation-item";

function mount(overrides = {}, term = "", active = false) {
  const actions: RowActions = {
    rename: vi.fn(),
    pin: vi.fn(),
    remove: vi.fn(),
  };
  const close = vi.fn();
  const item = conversation("a", { title: "Alpha", ...overrides });
  render(
    withLocale(
      <ul>
        <HistoryRow
          item={item}
          active={active}
          term={term}
          close={close}
          actions={actions}
        />
      </ul>,
    ),
  );
  return { actions, close, item };
}

function openMenu() {
  fireEvent.click(screen.getByRole("button", { name: "Chat menu" }));
}

function startRename() {
  openMenu();
  fireEvent.click(screen.getByRole("menuitem", { name: "Rename" }));
  return screen.getByRole("textbox", {
    name: "Chat title",
  }) as HTMLInputElement;
}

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
