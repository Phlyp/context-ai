import { useCallback, useEffect, useState } from 'react';
import { fetchExplanations, fetchMyVotes, rateExplanation } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { usePoints } from '../lib/points';
import type { ExplanationScore, Grade, MyVote, TermInfo, User } from '../lib/types';
import { ExplanationCard } from './ExplanationCard';
import { ExplanationForm } from './ExplanationForm';

interface Props {
  user: User;
  term: TermInfo;
  /** Schon geladene Erklärungen (Side Panel), sonst lädt die Ansicht selbst. */
  initialExplanations?: ExplanationScore[];
  highlightId?: string | null;
  /** Suchtext, falls über ein Synonym gefunden (US-08). */
  query?: string;
}

// Begriff mit allen Erklärungen, Bewerten (US-12/13) und "Bessere Erklärung vorschlagen" (US-14).
// Wird im Side Panel und auf der Homepage genutzt. Bei neuem Begriff mit neuem `key` rendern.
export function TermView({ user, term, initialExplanations, highlightId: initialHighlight, query }: Props) {
  const { afterAction } = usePoints();
  const [explanations, setExplanations] = useState<ExplanationScore[] | null>(initialExplanations ?? null);
  const [votes, setVotes] = useState<Record<string, MyVote>>({});
  const [highlightId, setHighlightId] = useState(initialHighlight ?? null);
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (withExplanations: boolean) => {
      try {
        const [list, mine] = await Promise.all([
          withExplanations ? fetchExplanations(term.id) : null,
          fetchMyVotes(user.id, term.id),
        ]);
        if (list) setExplanations(list);
        setVotes(Object.fromEntries(mine.map((v) => [v.explanation_id, v])));
      } catch (err) {
        setError(errorMessage(err));
      }
    },
    [term.id, user.id],
  );

  // Erklärungen nur laden, wenn sie nicht mitgegeben wurden; eigene Stimmen immer.
  const hasInitial = initialExplanations !== undefined;
  useEffect(() => {
    void load(!hasInitial);
  }, [load, hasInitial]);

  async function rate(explanationId: string, grade: Grade) {
    const score = await rateExplanation(user.id, explanationId, grade);
    // Note sofort aktualisieren, aber nicht umsortieren, damit nichts unter dem Mauszeiger springt.
    setExplanations((list) => list?.map((e) => (e.id === explanationId ? { ...e, ...score } : e)) ?? list);
    setVotes((v) => ({ ...v, [explanationId]: { explanation_id: explanationId, is_mine: false, my_grade: grade } }));
    void afterAction();
  }

  async function onSaved(explanationId: string) {
    setMode('list');
    setHighlightId(explanationId);
    await load(true);
  }

  const hasOwn = Object.values(votes).some((v) => v.is_mine);
  const foundViaAlias = query && query.toLowerCase() !== term.name.toLowerCase();

  return (
    <section className="term-view">
      <header className="term-head">
        <h2>{term.name}</h2>
        <div className="term-tags">
          <span className={`chip${term.domainName ? '' : ' chip-muted'}`}>{term.domainName ?? 'Ohne Domäne'}</span>
          {term.aliases.length > 0 && <span className="muted small">auch: {term.aliases.join(', ')}</span>}
        </div>
        {foundViaAlias && <p className="hint">Gefunden über „{query}“</p>}
      </header>

      {error && <p className="error-text">{error}</p>}

      {explanations === null ? (
        <p className="muted">Lädt …</p>
      ) : mode === 'form' ? (
        <ExplanationForm
          user={user}
          termName={term.name}
          initialDomainId={term.domainId}
          heading={`Bessere Erklärung für „${term.name}“`}
          onSaved={onSaved}
          onCancel={() => setMode('list')}
        />
      ) : (
        <>
          <p className="section-label">
            {explanations.length} {explanations.length === 1 ? 'Erklärung' : 'Erklärungen'}
          </p>
          {explanations.map((e) => (
            <ExplanationCard
              key={e.id}
              explanation={e}
              myGrade={votes[e.id]?.my_grade ?? null}
              isMine={votes[e.id]?.is_mine ?? false}
              highlight={e.id === highlightId}
              onRate={(g) => rate(e.id, g)}
            />
          ))}
          {hasOwn ? (
            <p className="hint center">Du hast diesen Begriff schon erklärt.</p>
          ) : (
            <button className="btn btn-secondary btn-block" onClick={() => setMode('form')}>
              Bessere Erklärung vorschlagen
            </button>
          )}
        </>
      )}
    </section>
  );
}
