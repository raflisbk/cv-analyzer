export function isChatRoute(pathname: string | null): boolean {
  return pathname === "/app" || Boolean(pathname?.startsWith("/app/chat"));
}

export function isWhiteSurfaceRoute(pathname: string | null): boolean {
  return isChatRoute(pathname) || Boolean(pathname?.startsWith("/app/cvs"));
}

export function isWorkspaceRoute(pathname: string | null): boolean {
  return /^\/app\/cvs\/[^/]+\/?$/.test(pathname ?? "");
}
