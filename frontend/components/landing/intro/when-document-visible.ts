export function whenDocumentVisible(start: () => void) {
  if (document.visibilityState !== "hidden") {
    start();
    return () => undefined;
  }
  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      return;
    }
    document.removeEventListener("visibilitychange", onVisibilityChange);
    start();
  };
  document.addEventListener("visibilitychange", onVisibilityChange);
  return () =>
    document.removeEventListener("visibilitychange", onVisibilityChange);
}
