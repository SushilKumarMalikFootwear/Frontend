/**
 * Where to go after logging in. Only pages on this site are allowed: the URL
 * parser resolves every spelling browsers accept (//x, /\x, tabs), so
 * comparing origins catches what a prefix check misses.
 */
export function safeNext(next: string | null, origin: string): string {
  if (!next) return "/account/";
  try {
    const url = new URL(next, origin);
    if (url.origin !== origin) return "/account/";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/account/";
  }
}
