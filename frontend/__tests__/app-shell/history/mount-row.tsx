import { vi } from "vitest";
import { render, fireEvent, screen } from "@testing-library/react";
import HistoryRow, {
  type RowActions,
} from "@/components/app-shell/history/history-row";
import { withLocale } from "../../i18n/with-locale";
import { conversation } from "./conversation-item";

export function mount(overrides = {}, term = "", active = false) {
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

export function openMenu() {
  fireEvent.click(screen.getByRole("button", { name: "Chat menu" }));
}

export function startRename() {
  openMenu();
  fireEvent.click(screen.getByRole("menuitem", { name: "Rename" }));
  return screen.getByRole("textbox", {
    name: "Chat title",
  }) as HTMLInputElement;
}
