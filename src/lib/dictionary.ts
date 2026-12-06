import type { DictionaryEntry } from './types';

// US-27: Free Dictionary API (Daten aus Wiktionary, CC BY-SA 4.0).
// Es geht nur der Begriff raus: keine URL, kein umgebender Text, kein Username.

interface ApiResponse {
  word?: string;
  entries?: {
    language?: { code?: string };
    partOfSpeech?: string;
    senses?: { definition?: string }[];
  }[];
  source?: { url?: string; license?: { name?: string; url?: string } };
}

export async function lookupDictionary(word: string, timeoutMs = 2000): Promise<DictionaryEntry | null> {
  try {
    const url = `https://freedictionaryapi.com/api/v1/entries/all/${encodeURIComponent(word)}?translations=false`;
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), credentials: 'omit' });
    if (!res.ok) return null;
    const data = (await res.json()) as ApiResponse;
    for (const code of ['de', 'en'] as const) {
      const entry = data.entries?.find(
        (e) => e.language?.code === code && e.senses?.some((s) => s.definition?.trim()),
      );
      if (!entry) continue;
      return {
        word: data.word ?? word,
        language: code,
        partOfSpeech: entry.partOfSpeech ?? null,
        definitions: (entry.senses ?? [])
          .map((s) => s.definition?.trim() ?? '')
          .filter(Boolean)
          .slice(0, 3),
        sourceUrl: data.source?.url ?? null,
        license: data.source?.license?.name ?? null,
        licenseUrl: data.source?.license?.url ?? null,
      };
    }
    return null;
  } catch {
    // Timeout, Netzwerkfehler oder kaputte Antwort: gilt als "nicht gefunden".
    return null;
  }
}
