const STORAGE_KEY = "landing-snap";
const NATIVE_SNAP = "css";

function rememberQueryChoice(choice: string | null) {
  if (choice === NATIVE_SNAP) {
    window.localStorage.setItem(STORAGE_KEY, NATIVE_SNAP);
  } else if (choice !== null) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

export function nativeSnapRequested() {
  const choice = new URLSearchParams(window.location.search).get("snap");
  try {
    rememberQueryChoice(choice);
    return window.localStorage.getItem(STORAGE_KEY) === NATIVE_SNAP;
  } catch {
    return choice === NATIVE_SNAP;
  }
}
