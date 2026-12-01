export const HIGHLIGHT_SLOT = "{hl}";

export function splitHighlight(text: string): [string, string] | [string] {
  const at = text.indexOf(HIGHLIGHT_SLOT);
  if (at < 0) {
    return [text];
  }
  return [text.slice(0, at), text.slice(at + HIGHLIGHT_SLOT.length)];
}

export function stripEndPunctuation(text: string) {
  return text.trim().replace(/[.!?]+$/, "");
}

export function lastWordSlot(text: string) {
  const plain = stripEndPunctuation(text);
  const at = plain.lastIndexOf(" ");
  return {
    template: `${plain.slice(0, at + 1)}${HIGHLIGHT_SLOT}`,
    word: plain.slice(at + 1),
  };
}
