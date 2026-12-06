import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchGlossary } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { compareTermNames, matchesTerm, scoreLabel, termFromGlossary, truncate } from '../lib/format';
import { useDomains } from '../lib/hooks';
import type { GlossaryEntry, User } from '../lib/types';
import { NutriScore } from '../components/Grade';
import { BackIcon } from '../components/Icons';
import { TermView } from '../components/TermView';

// US-17: alle erklärten Begriffe alphabetisch, Suche über Name und Synonyme, Filter nach Domäne.
export function Glossary({ user }: { user: User }) {
  const domains = useDomains();
  const [entries, setEntries] = useState<GlossaryEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [domainId, setDomainId] = useState('');
  const [selected, setSelected] = useState<GlossaryEntry | null>(null);

  const load = useCallback(() => {
    fetchGlossary(true)
      .then(setEntries)
      .catch((err) => setError(errorMessage(err)));
  }, []);

  useEffect(load, [load]);

  const groups = useMemo(() => {
    const visible = (entries ?? [])
      .filter((e) => (!domainId || e.domain_id === domainId) && matchesTerm(e, query))
      .sort(compareTermNames);
    const byLetter = new Map<string, GlossaryEntry[]>();
    for (const e of visible) {
      const letter = /[a-zäöü]/i.test(e.term_name[0]) ? e.term_name[0].toLocaleUpperCase('de') : '#';
      byLetter.set(letter, [...(byLetter.get(letter) ?? []), e]);
    }
    return [...byLetter.entries()];
  }, [entries, query, domainId]);

  if (selected) {
    return (
      <div className="detail">
        <button
          className="btn btn-ghost btn-back"
          onClick={() => {
            setSelected(null);
            load();
          }}
        >
          <BackIcon /> Zurück zum Glossar
        </button>
        <TermView key={selected.term_id} user={user} term={termFromGlossary(selected)} />
      </div>
    );
  }

  const count = groups.reduce((n, [, list]) => n + list.length, 0);

  return (
    <section>
      <div className="page-head">
        <h1>Glossar</h1>
        <p className="muted">{entries ? `${count} von ${entries.length} Begriffen` : 'Lädt …'}</p>
      </div>

      <div className="toolbar">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Begriff oder Abkürzung suchen …"
          aria-label="Glossar durchsuchen"
        />
        <select value={domainId} onChange={(e) => setDomainId(e.target.value)} aria-label="Nach Domäne filtern">
          <option value="">Alle Domänen</option>
          {domains.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error-text">{error}</p>}
      {entries && count === 0 && <p className="muted">Kein Begriff gefunden.</p>}

      {groups.map(([letter, list]) => (
        <div key={letter} className="letter-group">
          <h2 className="letter">{letter}</h2>
          <div className="glossary-grid">
            {list.map((e) => (
              <button key={e.term_id} className="card glossary-item" onClick={() => setSelected(e)}>
                <span className="glossary-item-head">
                  <span className="glossary-name">{e.term_name}</span>
                  {e.domain_name && <span className="chip chip-small">{e.domain_name}</span>}
                </span>
                {e.aliases.length > 0 && <span className="muted small">auch: {e.aliases.join(', ')}</span>}
                <span className="glossary-body">{truncate(e.best_body, 160)}</span>
                <span className="glossary-foot">
                  <NutriScore size="sm" grade={e.best_grade} />
                  <span className="small">{scoreLabel(e.best_grade, e.best_vote_count)}</span>
                  {e.explanation_count > 1 && (
                    <span className="muted small">· {e.explanation_count} Erklärungen</span>
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
