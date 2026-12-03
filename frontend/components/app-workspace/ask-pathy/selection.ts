export interface RectPercent {
  left: number;
  top: number;
  width: number;
  height: number;
}

const DOCUMENT_SELECTOR = ".ProseMirror, .react-pdf__Page";

function elementOf(node: Node | null | undefined): Element | null {
  if (!node) {
    return null;
  }
  return node instanceof Element ? node : node.parentElement;
}

export function isInsideDocument(
  selection: Selection,
  container?: HTMLElement | null,
): boolean {
  const anchor = elementOf(selection.anchorNode);
  const focus = elementOf(selection.focusNode);
  if (!anchor || !focus) {
    return false;
  }
  if (container) {
    return container.contains(anchor) && container.contains(focus);
  }
  return Boolean(anchor.closest(DOCUMENT_SELECTOR));
}

export function pagePercent(
  selection: Selection,
  rect: DOMRect,
): RectPercent | undefined {
  const page = elementOf(selection.anchorNode)?.closest(".react-pdf__Page");
  if (!page) {
    return undefined;
  }
  const pageRect = page.getBoundingClientRect();
  if (!pageRect.width || !pageRect.height) {
    return undefined;
  }
  return {
    left: ((rect.left - pageRect.left) / pageRect.width) * 100,
    top: ((rect.top - pageRect.top) / pageRect.height) * 100,
    width: (rect.width / pageRect.width) * 100,
    height: (rect.height / pageRect.height) * 100,
  };
}

export function isAskPathyEvent(event: Event): boolean {
  const target = event.target;
  return (
    target instanceof Element && Boolean(target.closest("[data-ask-pathy]"))
  );
}
