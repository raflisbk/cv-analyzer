import type { SectionNavigator } from "./lock-context";

function sameDocumentHash(link: HTMLAnchorElement) {
  const url = new URL(link.href, window.location.href);
  const samePage =
    url.origin === window.location.origin &&
    url.pathname === window.location.pathname;
  return samePage && url.hash.length > 1 ? url.hash : null;
}

function plainPrimaryClick(event: MouseEvent) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
  );
}

export function attachAnchors(context: SectionNavigator) {
  const onClick = (event: MouseEvent) => {
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[href*='#']")
        : null;
    const hash = link && plainPrimaryClick(event) && sameDocumentHash(link);
    if (!hash || !context.goTo(decodeURIComponent(hash.slice(1)))) {
      return;
    }
    event.preventDefault();
    window.history.pushState(null, "", hash);
  };
  const onHashChange = () => {
    const hash = window.location.hash.slice(1);
    if (hash) {
      context.goTo(decodeURIComponent(hash));
    }
  };
  document.addEventListener("click", onClick);
  window.addEventListener("hashchange", onHashChange);
  return () => {
    document.removeEventListener("click", onClick);
    window.removeEventListener("hashchange", onHashChange);
  };
}
