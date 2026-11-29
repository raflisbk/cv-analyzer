const KEY = "pathkr.activeConversation";

export function readActiveConversation(): string | null {
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function writeActiveConversation(id: string) {
  try {
    window.sessionStorage.setItem(KEY, id);
  } catch {
    return;
  }
}

export function clearActiveConversation() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    return;
  }
}

export function chatHref(id: string | null): string {
  return id ? `/app/chat/${id}` : "/app";
}
