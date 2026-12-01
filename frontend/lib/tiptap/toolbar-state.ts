import type { Editor } from "@tiptap/core";
import { parseFontSize } from "./font-steps";

export type BlockStyle = "p" | "h1" | "h2" | "h3";

export interface ToolbarState {
  block: BlockStyle;
  fontFamily: string;
  fontSize: number;
  color: string;
  highlight: string;
  link: string;
  words: number;
}

function blockStyle(editor: Editor): BlockStyle {
  for (const level of [1, 2, 3] as const) {
    if (editor.isActive("heading", { level })) {
      return `h${level}`;
    }
  }
  return "p";
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export function readToolbarState(editor: Editor): ToolbarState {
  const style = editor.getAttributes("textStyle");
  const highlight = editor.getAttributes("highlight");
  return {
    block: blockStyle(editor),
    fontFamily: String(style.fontFamily ?? ""),
    fontSize: parseFontSize(style.fontSize),
    color: String(style.color ?? ""),
    highlight: String(highlight.color ?? ""),
    link: String(editor.getAttributes("link").href ?? ""),
    words: countWords(
      editor.state.doc.textBetween(0, editor.state.doc.content.size, " ", " "),
    ),
  };
}
