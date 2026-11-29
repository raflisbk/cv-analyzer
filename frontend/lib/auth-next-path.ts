const DEFAULT_NEXT_PATH = "/app";
const PROBE_ORIGIN = "http://probe.invalid";

export function safeNextPath(next: string | null): string {
  if (!next?.startsWith("/")) {
    return DEFAULT_NEXT_PATH;
  }
  try {
    const resolved = new URL(next, PROBE_ORIGIN);
    const path = resolved.pathname + resolved.search + resolved.hash;
    const sameOrigin = resolved.origin === PROBE_ORIGIN;
    return sameOrigin && !/^\/[/\\]/.test(path) ? path : DEFAULT_NEXT_PATH;
  } catch {
    return DEFAULT_NEXT_PATH;
  }
}
