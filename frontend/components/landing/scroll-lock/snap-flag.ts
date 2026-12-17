const STORAGE_KEY = "landing-snap";
const LOCK_FALLBACK = "off";

function rememberQueryChoice(choice: string | null) {
  if (choice === LOCK_FALLBACK) {
    window.localStorage.setItem(STORAGE_KEY, LOCK_FALLBACK);
  } else if (choice !== null) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

export function nativeSnapRequested() {
  const choice = new URLSearchParams(window.location.search).get("snap");
  try {
    rememberQueryChoice(choice);
    return window.localStorage.getItem(STORAGE_KEY) !== LOCK_FALLBACK;
  } catch {
    return choice !== LOCK_FALLBACK;
  }
}
