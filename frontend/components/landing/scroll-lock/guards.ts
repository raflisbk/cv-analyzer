const TYPING = "input, textarea, select, [contenteditable='true']";
const OVERLAY = "[role='dialog'], [role='menu'], [role='listbox']";
const ACTIVATABLE =
  "button, a, summary, [role='button'], [role='menuitem'], [role='tab']";

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const hasCoarsePointer = () =>
  window.matchMedia("(pointer: coarse)").matches;

export function introRunning() {
  const loader = document.querySelector<HTMLElement>("[data-landing-loader]");
  return loader !== null && loader.style.display !== "none";
}

export function whenIntroDone(callback: () => void) {
  if (!introRunning()) {
    callback();
    return () => {};
  }
  window.addEventListener("landing-intro-complete", callback, { once: true });
  return () => window.removeEventListener("landing-intro-complete", callback);
}

export function lockEnabled() {
  return (
    !prefersReducedMotion() &&
    !hasCoarsePointer() &&
    !introRunning() &&
    !document.body.hasAttribute("data-scroll-locked")
  );
}

function scrollsOnItsOwn(element: Element) {
  const { overflowY } = getComputedStyle(element);
  const scrollable = overflowY === "auto" || overflowY === "scroll";
  return scrollable && element.scrollHeight > element.clientHeight + 1;
}

export function ownsWheel(target: EventTarget | null) {
  if (!(target instanceof Element)) {
    return false;
  }
  if (target.closest(TYPING) || target.closest(OVERLAY)) {
    return true;
  }
  for (
    let node: Element | null = target;
    node && node !== document.body;
    node = node.parentElement
  ) {
    if (scrollsOnItsOwn(node)) {
      return true;
    }
  }
  return false;
}

export function ownsKey(event: KeyboardEvent) {
  const target = event.target;
  if (!(target instanceof Element)) {
    return false;
  }
  if (target.closest(TYPING) || target.closest(OVERLAY)) {
    return true;
  }
  return event.key === " " && target.closest(ACTIVATABLE) !== null;
}
