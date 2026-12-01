import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, screen } from "@testing-library/react";
import type { Editor } from "@tiptap/core";
import { render } from "../../i18n/render-with-locale";
import { EditorToolbar } from "@/components/app-workspace/editor-toolbar";
import { findMatches, nextMatchIndex } from "@/lib/tiptap/find-replace";
import { createEditor } from "./editor-fixture";

let editor: Editor;

afterEach(() => {
  cleanup();
  editor?.destroy();
});

function openFind(content: string) {
  editor = createEditor(content);
  render(
    <EditorToolbar
      editor={editor}
      zoom={100}
      setZoom={vi.fn()}
      panelOpen
      togglePanel={vi.fn()}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Find and replace" }));
  fireEvent.change(screen.getByLabelText("Find in document"), {
    target: { value: "team" },
  });
}

const selected = () =>
  editor.state.doc.textBetween(
    editor.state.selection.from,
    editor.state.selection.to,
  );

it("finds matches across suggestion marks, case-insensitively", () => {
  editor = createEditor(
    '<p>Led <span data-fix-id="f">te</span>am. TEAM</p><p>team</p>',
  );
  const matches = findMatches(editor.state.doc, "team");
  expect(matches).toHaveLength(3);
  expect(editor.state.doc.textBetween(matches[0].from, matches[0].to)).toBe(
    "team",
  );
  expect(nextMatchIndex(matches, matches[2].to)).toBe(0);
  expect(findMatches(editor.state.doc, "")).toEqual([]);
});

it("counts matches and selects the next one", () => {
  openFind("<p>team one, team two</p>");
  expect(screen.getByText("– of 2")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Find next" }));
  expect(selected()).toBe("team");
  expect(screen.getByText("1 of 2")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Find next" }));
  expect(screen.getByText("2 of 2")).toBeInTheDocument();
});

it("replaces the selected match then moves on", () => {
  openFind("<p>team one, team two</p>");
  fireEvent.change(screen.getByLabelText("Replace with"), {
    target: { value: "squad" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Find next" }));
  fireEvent.click(screen.getByRole("button", { name: "Replace" }));
  expect(editor.getText()).toBe("squad one, team two");
  expect(selected()).toBe("team");
});

it("replaces all matches in one undo step", () => {
  openFind("<p>team one, Team two</p>");
  fireEvent.change(screen.getByLabelText("Replace with"), {
    target: { value: "crew" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Replace all" }));
  expect(editor.getText()).toBe("crew one, crew two");
  expect(screen.getByText("No matches")).toBeInTheDocument();
  editor.commands.undo();
  expect(editor.getText()).toBe("team one, Team two");
});

it("closes on Escape", () => {
  openFind("<p>team</p>");
  fireEvent.keyDown(screen.getByLabelText("Find in document"), {
    key: "Escape",
  });
  expect(screen.queryByLabelText("Find in document")).not.toBeInTheDocument();
});
