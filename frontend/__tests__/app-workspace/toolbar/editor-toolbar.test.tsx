import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import type { Editor } from "@tiptap/core";
import { render } from "../../i18n/render-with-locale";
import { EditorToolbar } from "@/components/app-workspace/editor-toolbar";
import { createEditor, selectText } from "./editor-fixture";

let editor: Editor;

afterEach(() => {
  cleanup();
  editor?.destroy();
});

function renderToolbar(content?: string) {
  editor = createEditor(content);
  const props = {
    zoom: 100,
    setZoom: vi.fn(),
    panelOpen: true,
    togglePanel: vi.fn(),
  };
  render(<EditorToolbar editor={editor} {...props} />);
  return props;
}

const button = (name: string) => screen.getByRole("button", { name });

it.each([
  ["Bold", "bold"],
  ["Italic", "italic"],
  ["Underline", "underline"],
  ["Strikethrough", "strike"],
])("%s toggles the %s mark and its pressed state", (label, mark) => {
  renderToolbar();
  act(() => selectText(editor, "Hello"));
  expect(button(label)).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(button(label));
  expect(editor.isActive(mark)).toBe(true);
  expect(button(label)).toHaveAttribute("aria-pressed", "true");
});

it("follows the selection for pressed states", () => {
  renderToolbar("<p><strong>Bold</strong> plain</p>");
  act(() => selectText(editor, "Bold"));
  expect(button("Bold")).toHaveAttribute("aria-pressed", "true");
  act(() => selectText(editor, "plain"));
  expect(button("Bold")).toHaveAttribute("aria-pressed", "false");
});

it.each([
  ["Align left", "left"],
  ["Align centre", "center"],
  ["Align right", "right"],
  ["Justify", "justify"],
])("%s sets text-align %s", (label, value) => {
  renderToolbar();
  fireEvent.click(button(label));
  expect(editor.isActive({ textAlign: value })).toBe(true);
  expect(button(label)).toHaveAttribute("aria-pressed", "true");
});

it("toggles bulleted and numbered lists", () => {
  renderToolbar();
  fireEvent.click(button("Bulleted list"));
  expect(editor.isActive("bulletList")).toBe(true);
  fireEvent.click(button("Numbered list"));
  expect(editor.isActive("orderedList")).toBe(true);
});

it("indents and outdents only where a list item can move", () => {
  renderToolbar("<ul><li><p>One</p></li><li><p>Two</p></li></ul>");
  act(() => selectText(editor, "One"));
  expect(button("Increase indent")).toBeDisabled();
  act(() => selectText(editor, "Two"));
  fireEvent.click(button("Increase indent"));
  expect(editor.getHTML()).toContain("<li><p>One</p><ul>");
  fireEvent.click(button("Decrease indent"));
  expect(editor.getHTML()).not.toContain("<li><p>One</p><ul>");
});

it("disables undo until there is history, then undoes", () => {
  renderToolbar();
  expect(button("Undo")).toBeDisabled();
  expect(button("Redo")).toBeDisabled();
  act(() => {
    editor.commands.insertContent(" again");
  });
  fireEvent.click(button("Undo"));
  expect(editor.getText()).toBe("Hello world");
  expect(button("Redo")).toBeEnabled();
});

it("inserts a table", () => {
  renderToolbar();
  fireEvent.click(button("Insert table"));
  expect(editor.getHTML()).toContain("<table");
});

it("clears formatting but keeps suggestion marks", () => {
  renderToolbar(
    '<p><strong><span data-fix-id="f1">Led team</span></strong></p>',
  );
  act(() => selectText(editor, "Led team"));
  fireEvent.click(button("Clear formatting"));
  expect(editor.getHTML()).not.toContain("<strong>");
  expect(editor.getHTML()).toContain('data-fix-id="f1"');
});

it("shows tooltips with shortcuts", () => {
  renderToolbar();
  expect(button("Bold")).toHaveAttribute("title", "Bold (Ctrl+B)");
  expect(button("Bold")).toHaveAttribute("aria-keyshortcuts", "Control+B");
});
