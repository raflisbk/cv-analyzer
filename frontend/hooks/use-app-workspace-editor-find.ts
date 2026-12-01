"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import {
  findMatches,
  nextMatchIndex,
  type TextMatch,
} from "@/lib/tiptap/find-replace";

function selectedMatch(editor: Editor, matches: TextMatch[]) {
  const { from, to } = editor.state.selection;
  return matches.findIndex((match) => match.from === from && match.to === to);
}

export function useAppWorkspaceEditorFind(editor: Editor | null) {
  const [query, setQuery] = useState("");
  const [replacement, setReplacement] = useState("");
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const matches = current ? findMatches(current.state.doc, query) : [];
      const index = current ? selectedMatch(current, matches) : -1;
      return { count: matches.length, current: index };
    },
  });
  function findNext() {
    if (!editor) {
      return;
    }
    const matches = findMatches(editor.state.doc, query);
    const index = nextMatchIndex(matches, editor.state.selection.to);
    if (index >= 0) {
      editor.chain().setTextSelection(matches[index]).scrollIntoView().run();
    }
  }
  function replaceMatches(matches: TextMatch[]) {
    editor
      ?.chain()
      .command(({ tr }) => {
        [...matches].reverse().forEach((match) => {
          tr.insertText(replacement, match.from, match.to);
        });
        return matches.length > 0;
      })
      .run();
  }
  function replace() {
    if (!editor) {
      return;
    }
    const matches = findMatches(editor.state.doc, query);
    const index = selectedMatch(editor, matches);
    if (index >= 0) {
      replaceMatches([matches[index]]);
    }
    findNext();
  }
  function replaceAll() {
    replaceMatches(editor ? findMatches(editor.state.doc, query) : []);
  }
  return {
    query,
    setQuery,
    replacement,
    setReplacement,
    count: state?.count ?? 0,
    current: state?.current ?? -1,
    findNext,
    replace,
    replaceAll,
  };
}
