import type { Extensions } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";
import { TableKit } from "@tiptap/extension-table";
import {
  Color,
  FontFamily,
  FontSize,
  TextStyle,
} from "@tiptap/extension-text-style";
import { AppSuggestionMark } from "@/components/app-workspace/suggestion-mark";
import { ActiveSuggestion } from "./active-suggestion";

export function workspaceExtensions(): Extensions {
  return [
    StarterKit.configure({
      link: { openOnClick: false, defaultProtocol: "https" },
    }),
    TextStyle,
    Color,
    FontFamily,
    FontSize,
    Highlight.configure({ multicolor: true }),
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    TableKit.configure({ table: { resizable: false } }),
    AppSuggestionMark,
    ActiveSuggestion,
  ];
}
