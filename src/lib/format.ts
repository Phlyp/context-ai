import type { ExplanationScore, GlossaryEntry, Grade, TermInfo } from './types';

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatPoints(points: number): string {
  return `${points.toLocaleString('de-DE')} P`;
}

/** US-13: "B · 7 Stimmen" bzw. "Noch nicht bewertet". */
export function scoreLabel(grade: Grade | null, votes: number): string {
  if (!grade || votes === 0) return 'Noch nicht bewertet';
  return `${grade} · ${votes} ${votes === 1 ? 'Stimme' : 'Stimmen'}`;
}

export function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, '')} …`;
}

export function isUrl(text: string): boolean {
  return /^https?:\/\/\S+$/i.test(text.trim());
}

export function termFromExplanation(e: ExplanationScore): TermInfo {
  return { id: e.term_id, name: e.term_name, aliases: e.aliases, domainId: e.domain_id, domainName: e.domain_name };
}

export function termFromGlossary(g: GlossaryEntry): TermInfo {
  return { id: g.term_id, name: g.term_name, aliases: g.aliases, domainId: g.domain_id, domainName: g.domain_name };
}

/** Glossar-Suche über Name und Synonyme, ohne Groß-/Kleinschreibung (US-08, US-17). */
export function matchesTerm(entry: { term_name: string; aliases: string[] }, query: string): boolean {
  const needle = query.trim().toLocaleLowerCase('de');
  if (!needle) return true;
  return [entry.term_name, ...entry.aliases].some((s) => s.toLocaleLowerCase('de').includes(needle));
}

export function compareTermNames(a: { term_name: string }, b: { term_name: string }): number {
  return a.term_name.localeCompare(b.term_name, 'de', { sensitivity: 'base' });
}

export function openHomepage(hash = ''): void {
  chrome.tabs.create({ url: chrome.runtime.getURL(`home.html${hash}`) });
}
