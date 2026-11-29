import { useEffect, type RefObject } from "react";

export function useFooterHeight(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const footer = ref.current;
    if (!footer) {
      return;
    }
    const root = document.documentElement;
    const publish = () =>
      root.style.setProperty("--footer-height", `${footer.offsetHeight}px`);
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(footer);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--footer-height");
    };
  }, [ref]);
}
