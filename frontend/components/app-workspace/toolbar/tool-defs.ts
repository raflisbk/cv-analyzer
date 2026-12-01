import type { ChainedCommands, Editor } from "@tiptap/core";
import {
  TextAlignCenter,
  TextAlignJustify,
  TextAlignStart,
  TextAlignEnd,
  Bold,
  ListIndentDecrease,
  ListIndentIncrease,
  Italic,
  List,
  ListOrdered,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Table,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react";

export interface ToolDef {
  id: string;
  icon: LucideIcon;
  shortcut?: string;
  run: (chain: ChainedCommands) => ChainedCommands;
  active?: (editor: Editor) => boolean;
}

const FORMATTING_MARKS = [
  "bold",
  "italic",
  "underline",
  "strike",
  "code",
  "link",
  "highlight",
  "textStyle",
];

function clearFormatting(chain: ChainedCommands): ChainedCommands {
  return FORMATTING_MARKS.reduce(
    (current, mark) => current.unsetMark(mark, { extendEmptyMarkRange: true }),
    chain,
  )
    .clearNodes()
    .unsetTextAlign();
}

function align(id: string, value: string, icon: LucideIcon, key: string) {
  return {
    id,
    icon,
    shortcut: `Control+Shift+${key}`,
    run: (chain: ChainedCommands) => chain.setTextAlign(value),
    active: (editor: Editor) => editor.isActive({ textAlign: value }),
  };
}

export const HISTORY_TOOLS: ToolDef[] = [
  { id: "undo", icon: Undo2, shortcut: "Control+Z", run: (c) => c.undo() },
  {
    id: "redo",
    icon: Redo2,
    shortcut: "Control+Shift+Z",
    run: (c) => c.redo(),
  },
];

export const FORMAT_TOOLS: ToolDef[] = [
  ["bold", Bold, "B", (c: ChainedCommands) => c.toggleBold()],
  ["italic", Italic, "I", (c: ChainedCommands) => c.toggleItalic()],
  ["underline", Underline, "U", (c: ChainedCommands) => c.toggleUnderline()],
  [
    "strike",
    Strikethrough,
    "Shift+S",
    (c: ChainedCommands) => c.toggleStrike(),
  ],
].map(([id, icon, key, run]) => ({
  id: id as string,
  icon: icon as LucideIcon,
  shortcut: `Control+${key as string}`,
  run: run as ToolDef["run"],
  active: (editor: Editor) => editor.isActive(id as string),
}));

export const ALIGN_TOOLS: ToolDef[] = [
  align("alignLeft", "left", TextAlignStart, "L"),
  align("alignCenter", "center", TextAlignCenter, "E"),
  align("alignRight", "right", TextAlignEnd, "R"),
  align("alignJustify", "justify", TextAlignJustify, "J"),
];

export const LIST_TOOLS: ToolDef[] = [
  {
    id: "bulletList",
    icon: List,
    shortcut: "Control+Shift+8",
    run: (c) => c.toggleBulletList(),
    active: (editor) => editor.isActive("bulletList"),
  },
  {
    id: "orderedList",
    icon: ListOrdered,
    shortcut: "Control+Shift+7",
    run: (c) => c.toggleOrderedList(),
    active: (editor) => editor.isActive("orderedList"),
  },
  {
    id: "outdent",
    icon: ListIndentDecrease,
    shortcut: "Shift+Tab",
    run: (c) => c.liftListItem("listItem"),
  },
  {
    id: "indent",
    icon: ListIndentIncrease,
    shortcut: "Tab",
    run: (c) => c.sinkListItem("listItem"),
  },
];

export const INSERT_TOOLS: ToolDef[] = [
  {
    id: "table",
    icon: Table,
    run: (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: false }),
  },
  { id: "clear", icon: RemoveFormatting, run: clearFormatting },
];
