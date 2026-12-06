import type { DictionaryEntry } from '../lib/types';

// US-27: allgemeine Bedeutung, klar getrennt von firmeninternen Erklärungen. Ohne Note, ohne Punkte.
export function DictionaryCard({ entry }: { entry: DictionaryEntry }) {
  return (
    <article className="card dictionary">
      <p className="dictionary-label">Im Wörterbuch gefunden</p>
      <p className="hint">Allgemeine Bedeutung – bei uns kann der Begriff etwas anderes bedeuten.</p>
      <p className="dictionary-word">
        <strong>{entry.word}</strong>
        {entry.partOfSpeech && <span className="muted"> · {entry.partOfSpeech}</span>}
        <span className="muted"> · {entry.language === 'de' ? 'Deutsch' : 'Englisch'}</span>
      </p>
      <ol className="dictionary-defs">
        {entry.definitions.map((d, i) => (
          <li key={i}>{d}</li>
        ))}
      </ol>
      <p className="meta">
        <span>Englische Definition aus Wiktionary</span>
      </p>
      <p className="meta">
        <span>
          Quelle:{' '}
          {entry.sourceUrl ? (
            <a href={entry.sourceUrl} target="_blank" rel="noreferrer">
              Wiktionary
            </a>
          ) : (
            'Wiktionary'
          )}{' '}
          via Free Dictionary API · Lizenz:{' '}
          {entry.licenseUrl ? (
            <a href={entry.licenseUrl} target="_blank" rel="noreferrer">
              {entry.license ?? 'CC BY-SA 4.0'}
            </a>
          ) : (
            (entry.license ?? 'CC BY-SA 4.0')
          )}
        </span>
      </p>
    </article>
  );
}
