import type { Node as ProseMirrorNode } from "@tiptap/pm/model";

export interface TextMatch {
  from: number;
  to: number;
}

const OBJECT_PLACEHOLDER = "￼";

function indexTextblock(block: ProseMirrorNode, start: number) {
  let text = "";
  const positions: number[] = [];
  block.forEach((child, offset) => {
    const content = child.isText ? (child.text ?? "") : OBJECT_PLACEHOLDER;
    for (let index = 0; index < content.length; index += 1) {
      positions.push(start + offset + (child.isText ? index : 0));
    }
    text += content;
  });
  return { text: text.toLocaleLowerCase(), positions };
}

export function findMatches(doc: ProseMirrorNode, query: string): TextMatch[] {
  const needle = query.toLocaleLowerCase();
  const matches: TextMatch[] = [];
  if (!needle) {
    return matches;
  }
  doc.descendants((node, pos) => {
    if (!node.isTextblock) {
      return true;
    }
    const { text, positions } = indexTextblock(node, pos + 1);
    let index = text.indexOf(needle);
    while (index !== -1) {
      const last = positions[index + needle.length - 1];
      matches.push({ from: positions[index], to: last + 1 });
      index = text.indexOf(needle, index + needle.length);
    }
    return false;
  });
  return matches;
}

export function nextMatchIndex(matches: TextMatch[], after: number): number {
  if (!matches.length) {
    return -1;
  }
  const index = matches.findIndex((match) => match.from >= after);
  return index === -1 ? 0 : index;
}
