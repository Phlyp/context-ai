import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchExplanation, fetchOpenTerms } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { termFromExplanation } from '../lib/format';
import { useDomains } from '../lib/hooks';
import type { OpenTerm, TermInfo, User } from '../lib/types';
import { ExplanationForm } from '../components/ExplanationForm';
import { BackIcon } from '../components/Icons';
import { TermView } from '../components/TermView';

// US-19: offene Begriffe, meistgemeldete zuerst, Filter nach Domäne, Klick -> Formular aus US-11.
export function OpenTerms({ user }: { user: User }) {
  const domains = useDomains();
  const [rows, setRows] = useState<OpenTerm[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [domainId, setDomainId] = useState('');
  const [selected, setSelected] = useState<OpenTerm | null>(null);
  const [explained, setExplained] = useState<{ term: TermInfo; highlightId: string } | null>(null);

  const load = useCallback(() => {
    fetchOpenTerms()
      .then(setRows)
      .catch((err) => setError(errorMessage(err)));
  }, []);

  useEffect(load, [load]);

  const visible = useMemo(
    () => (rows ?? []).filter((r) => !domainId || r.domain_id === domainId),
    [rows, domainId],
  );

  function backToList() {
    setSelected(null);
    setExplained(null);
    load();
  }

  async function onSaved(explanationId: string) {
    try {
      const explanation = await fetchExplanation(explanationId);
      setExplained({ term: termFromExplanation(explanation), highlightId: explanationId });
      setSelected(null);
    } catch (err) {
      setError(errorMessage(err));
      backToList();
    }
  }

  if (explained || selected) {
    return (
      <div className="detail">
        <button className="btn btn-ghost btn-back" onClick={backToList}>
          <BackIcon /> Zurück zu den offenen Begriffen
        </button>
        {explained ? (
          <TermView key={explained.term.id} user={user} term={explained.term} highlightId={explained.highlightId} />
        ) : (
          selected && (
            <ExplanationForm
              user={user}
              termName={selected.term_name}
              initialDomainId={selected.domain_id}
              heading={`Erkläre „${selected.term_name}“`}
              onSaved={onSaved}
              onCancel={backToList}
            />
          )
        )}
      </div>
    );
  }

  return (
    <section>
      <div className="page-head">
        <h1>Offene Begriffe</h1>
        <p className="muted">Diese Begriffe hat jemand nachgeschlagen und nicht verstanden. Kannst du helfen?</p>
      </div>

      <div className="toolbar">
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
      {!rows && !error && <p className="muted">Lädt …</p>}
      {rows && visible.length === 0 && <p className="muted">Keine offenen Begriffe – alles erklärt!</p>}

      <ul className="open-list">
        {visible.map((r) => (
          <li key={r.term_id} className="card open-row">
            <span className="open-name">
              <strong>{r.term_name}</strong>
              <span className={`chip chip-small${r.domain_name ? '' : ' chip-muted'}`}>
                {r.domain_name ?? 'Bereich unbekannt'}
              </span>
            </span>
            <span className="muted small">
              {r.report_count} {r.report_count === 1 ? 'Meldung' : 'Meldungen'}
            </span>
            <button className="btn btn-primary btn-small" onClick={() => setSelected(r)}>
              Erklären
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
