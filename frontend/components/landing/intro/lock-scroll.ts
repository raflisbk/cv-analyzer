export function lockScroll() {
  const previousRestoration = history.scrollRestoration;
  const htmlOverflow = document.documentElement.style.overflow;
  const bodyOverflow = document.body.style.overflow;
  const top = () => window.scrollTo(0, 0);
  const unlock = () => {
    document.documentElement.style.overflow = htmlOverflow;
    document.body.style.overflow = bodyOverflow;
  };
  history.scrollRestoration = "manual";
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
  top();
  window.addEventListener("load", top);
  return {
    top,
    unlock,
    restore: () => {
      window.removeEventListener("load", top);
      history.scrollRestoration = previousRestoration;
      unlock();
    },
  };
}
