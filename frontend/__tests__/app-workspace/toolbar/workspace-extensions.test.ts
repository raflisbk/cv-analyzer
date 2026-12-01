import { afterEach, expect, it } from "vitest";
import type { Editor } from "@tiptap/core";
import { createEditor, selectText } from "./editor-fixture";

let editor: Editor;

afterEach(() => editor?.destroy());

it("keeps font size, colour, font family and highlight through a draft round trip", () => {
  editor = createEditor("<p>Lead designer</p>");
  selectText(editor, "Lead");
  editor
    .chain()
    .setFontSize("18px")
    .setColor("#f42902")
    .setFontFamily("Georgia, serif")
    .setHighlight({ color: "#f2ff00" })
    .run();
  const draft = editor.getJSON();
  editor.commands.setContent(draft);
  selectText(editor, "Lead");
  expect(editor.getAttributes("textStyle")).toMatchObject({
    fontSize: "18px",
    color: "#f42902",
    fontFamily: "Georgia, serif",
  });
  expect(editor.getAttributes("highlight").color).toBe("#f2ff00");
  expect(editor.getHTML()).toContain("font-size: 18px");
});

it("keeps a table and suggestion marks through a draft round trip", () => {
  editor = createEditor(
    '<p><span data-fix-id="fix-1" data-label="Impact">Built apps</span></p>',
  );
  editor.commands.insertTable({ rows: 2, cols: 2, withHeaderRow: false });
  editor.commands.setContent(editor.getJSON());
  const html = editor.getHTML();
  expect(html).toContain("<table");
  expect(html).toContain('data-fix-id="fix-1"');
  expect(html).toContain('class="suggestion-highlight"');
});

it("marks only the active suggestion with a decoration", () => {
  editor = createEditor(
    '<p><span data-fix-id="a">One</span> and <span data-fix-id="b">Two</span></p>',
  );
  editor.commands.setActiveSuggestion("b");
  const active = editor.view.dom.querySelectorAll(".suggestion-active");
  expect([...active].map((node) => node.textContent)).toEqual(["Two"]);
  editor.commands.setActiveSuggestion(null);
  expect(editor.view.dom.querySelector(".suggestion-active")).toBeNull();
});
