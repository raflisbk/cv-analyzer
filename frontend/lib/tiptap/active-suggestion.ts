import { Extension } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    activeSuggestion: {
      setActiveSuggestion: (fixId: string | null) => ReturnType;
    };
  }
}

export const activeSuggestionKey = new PluginKey<string | null>(
  "activeSuggestion",
);

function activeDecorations(doc: ProseMirrorNode, fixId: string | null) {
  if (!fixId) {
    return DecorationSet.empty;
  }
  const decorations: Decoration[] = [];
  doc.descendants((node, pos) => {
    const marked = node.marks.some(
      (mark) =>
        mark.type.name === "appSuggestion" && mark.attrs.fixId === fixId,
    );
    if (node.isText && marked) {
      decorations.push(
        Decoration.inline(pos, pos + node.nodeSize, {
          class: "suggestion-active",
        }),
      );
    }
  });
  return DecorationSet.create(doc, decorations);
}

export const ActiveSuggestion = Extension.create({
  name: "activeSuggestion",
  addCommands() {
    return {
      setActiveSuggestion:
        (fixId) =>
        ({ tr, dispatch }) => {
          if (dispatch) {
            tr.setMeta(activeSuggestionKey, fixId);
          }
          return true;
        },
    };
  },
  addProseMirrorPlugins() {
    return [
      new Plugin<string | null>({
        key: activeSuggestionKey,
        state: {
          init: () => null,
          apply: (tr, value) => {
            const next: unknown = tr.getMeta(activeSuggestionKey);
            return next === undefined ? value : (next as string | null);
          },
        },
        props: {
          decorations: (state) =>
            activeDecorations(
              state.doc,
              activeSuggestionKey.getState(state) ?? null,
            ),
        },
      }),
    ];
  },
});
