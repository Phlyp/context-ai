export const USERNAME_RE = /^[A-Za-z0-9._-]{3,30}$/;
export const TERM_MAX = 60;
export const BODY_MIN = 20;
export const BODY_MAX = 1000;

/** Markierten oder eingetippten Text für die Suche vorbereiten (US-04). */
export function normalizeQuery(text: string): string {
  return text.replace(/\s+/g, ' ').trim().slice(0, TERM_MAX).trim();
}

/** "KST, Cost Center" -> ["KST", "Cost Center"] */
export function parseAliases(text: string): string[] {
  const seen = new Set<string>();
  return text
    .split(/[,;]/)
    .map((a) => normalizeQuery(a))
    .filter((a) => {
      if (!a || seen.has(a.toLowerCase())) return false;
      seen.add(a.toLowerCase());
      return true;
    });
}
