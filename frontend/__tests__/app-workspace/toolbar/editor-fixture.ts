import { Editor, type Content } from "@tiptap/core";
import { workspaceExtensions } from "@/lib/tiptap/workspace-extensions";

function emptyRects(): DOMRectList {
  const list = [] as unknown as DOMRectList;
  return Object.assign(list, { item: () => null });
}

export function stubLayout() {
  const rect = new DOMRect(0, 0, 0, 0);
  Range.prototype.getBoundingClientRect = () => rect;
  Range.prototype.getClientRects = emptyRects;
  Element.prototype.scrollIntoView = () => undefined;
  document.elementFromPoint = () => null;
}

export function createEditor(content: Content = "<p>Hello world</p>") {
  stubLayout();
  const element = document.createElement("div");
  document.body.appendChild(element);
  return new Editor({ element, extensions: workspaceExtensions(), content });
}

export function selectText(editor: Editor, text: string) {
  let from = -1;
  editor.state.doc.descendants((node, pos) => {
    const index = node.isText ? (node.text ?? "").indexOf(text) : -1;
    if (from === -1 && index !== -1) {
      from = pos + index;
    }
  });
  editor.commands.setTextSelection({ from, to: from + text.length });
}
