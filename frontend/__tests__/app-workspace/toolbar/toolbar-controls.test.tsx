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
  act(() => selectText(editor, "Hello"));
  return props;
}

it("switches paragraph style and reflects headings", () => {
  renderToolbar();
  const select = screen.getByRole("combobox", { name: "Paragraph style" });
  fireEvent.change(select, { target: { value: "h2" } });
  expect(editor.isActive("heading", { level: 2 })).toBe(true);
  expect(select).toHaveValue("h2");
  fireEvent.change(select, { target: { value: "p" } });
  expect(editor.isActive("paragraph")).toBe(true);
});

it("sets and clears the font family", () => {
  renderToolbar();
  const select = screen.getByRole("combobox", { name: "Font" });
  fireEvent.change(select, { target: { value: "Georgia, serif" } });
  expect(editor.getAttributes("textStyle").fontFamily).toBe("Georgia, serif");
  fireEvent.change(select, { target: { value: "" } });
  expect(editor.getAttributes("textStyle").fontFamily).toBeFalsy();
});

it("steps the font size up and down with the value shown", () => {
  renderToolbar();
  expect(screen.getByLabelText("Font size")).toHaveTextContent("15");
  fireEvent.click(screen.getByRole("button", { name: "Increase font size" }));
  expect(editor.getAttributes("textStyle").fontSize).toBe("16px");
  expect(screen.getByLabelText("Font size")).toHaveTextContent("16");
  fireEvent.click(screen.getByRole("button", { name: "Decrease font size" }));
  fireEvent.click(screen.getByRole("button", { name: "Decrease font size" }));
  expect(editor.getAttributes("textStyle").fontSize).toBe("14px");
});

it("applies text and highlight colours", () => {
  renderToolbar();
  fireEvent.change(screen.getByLabelText("Text colour"), {
    target: { value: "#123456" },
  });
  expect(editor.getAttributes("textStyle").color).toBe("#123456");
  fireEvent.change(screen.getByLabelText("Highlight colour"), {
    target: { value: "#abcdef" },
  });
  expect(editor.getAttributes("highlight").color).toBe("#abcdef");
});

it("inserts, edits and removes a link", () => {
  renderToolbar();
  fireEvent.click(screen.getByRole("button", { name: "Insert or edit link" }));
  fireEvent.change(screen.getByLabelText("Link address"), {
    target: { value: "mira.dev" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Apply link" }));
  expect(editor.getAttributes("link").href).toBe("https://mira.dev");
  act(() => selectText(editor, "Hello"));
  fireEvent.click(screen.getByRole("button", { name: "Insert or edit link" }));
  expect(screen.getByLabelText("Link address")).toHaveValue("https://mira.dev");
  fireEvent.click(screen.getByRole("button", { name: "Remove link" }));
  expect(editor.isActive("link")).toBe(false);
});

it("refuses unsafe link schemes", () => {
  renderToolbar();
  fireEvent.click(screen.getByRole("button", { name: "Insert or edit link" }));
  fireEvent.change(screen.getByLabelText("Link address"), {
    target: { value: "javascript:alert(1)" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Apply link" }));
  expect(editor.isActive("link")).toBe(false);
});

it("shows the word count, zoom and panel toggle", () => {
  const props = renderToolbar();
  expect(screen.getByText("2 words")).toBeInTheDocument();
  fireEvent.change(screen.getByRole("combobox", { name: "Page zoom" }), {
    target: { value: "120" },
  });
  expect(props.setZoom).toHaveBeenCalledWith(120);
  const panel = screen.getByRole("button", { name: "Panel" });
  expect(panel).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(panel);
  expect(props.togglePanel).toHaveBeenCalled();
});

it("updates the word count as the document changes", () => {
  renderToolbar();
  act(() => {
    editor.commands.insertContentAt(
      editor.state.doc.content.size - 1,
      " again",
    );
  });
  expect(screen.getByText("3 words")).toBeInTheDocument();
});
