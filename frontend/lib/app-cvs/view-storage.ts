export type CvsView = "grid" | "list";

export const VIEW_STORAGE_KEY = "mycvs-view";

export function readStoredView(): CvsView {
  try {
    return window.localStorage.getItem(VIEW_STORAGE_KEY) === "list"
      ? "list"
      : "grid";
  } catch {
    return "grid";
  }
}

export function writeStoredView(view: CvsView): void {
  try {
    window.localStorage.setItem(VIEW_STORAGE_KEY, view);
  } catch {
    return;
  }
}
