const SAFE_SCHEME = /^(https?:|mailto:|tel:)/i;
const ANY_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

export function normaliseLink(value: string): string {
  const url = value.trim();
  if (!url) {
    return "";
  }
  if (SAFE_SCHEME.test(url)) {
    return url;
  }
  return ANY_SCHEME.test(url) ? "" : `https://${url}`;
}
