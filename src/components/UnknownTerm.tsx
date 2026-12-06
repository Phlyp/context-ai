import { useState } from 'react';
import { reportUnknownTerm } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { useDomains } from '../lib/hooks';
import { usePoints } from '../lib/points';
import type { DictionaryEntry, Domain, Term, User } from '../lib/types';
import { DictionaryCard } from './DictionaryCard';
import { ExplanationForm } from './ExplanationForm';

interface Props {
  user: User;
  query: string;
  /** Begriff existiert schon, hat aber keine Erklärung ("offen"). */
  existingTerm: Term | null;
  dictionary: DictionaryEntry | null;
  onExplained: (explanationId: string) => void;
}

type Step = 'ask' | 'report' | 'reported' | 'explain';

// US-09 fragen, US-10 melden, US-11 selbst erklären, US-27 Wörterbuch-Treffer darüber.
export function UnknownTerm({ user, query, existingTerm, dictionary, onExplained }: Props) {
  const domains = useDomains();
  const { afterAction } = usePoints();
  const [step, setStep] = useState<Step>('ask');
  const [reportedDomain, setReportedDomain] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = existingTerm?.name ?? query;

  async function report(domain: Domain | null) {
    setBusy(true);
    setError(null);
    try {
      await reportUnknownTerm(user.id, name, domain?.id ?? null);
      setReportedDomain(domain?.name ?? null);
      setStep('reported');
      void afterAction();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (step === 'explain') {
    return (
      <section className="term-view">
        <ExplanationForm
          user={user}
          termName={name}
          initialDomainId={existingTerm?.domain_id ?? null}
          heading={`Erkläre „${name}“`}
          onSaved={onExplained}
          onCancel={() => setStep('ask')}
        />
      </section>
    );
  }

  return (
    <section className="term-view">
      <header className="term-head">
        <h2>{name}</h2>
        <div className="term-tags">
          <span className="chip chip-muted">{existingTerm ? 'Offener Begriff' : 'Noch nicht im Glossar'}</span>
        </div>
      </header>

      {dictionary && <DictionaryCard entry={dictionary} />}

      {step === 'ask' && (
        <div className="card ask">
          <p className="ask-question">
            {dictionary ? 'Kennst du die Bedeutung bei uns?' : 'Diesen Begriff kennen wir noch nicht. Kennst du ihn?'}
          </p>
          <div className="actions actions-stack">
            <button className="btn btn-primary" onClick={() => setStep('explain')}>
              Ja, ich erkläre ihn
            </button>
            <button className="btn btn-secondary" onClick={() => setStep('report')}>
              Nein, ich kenne ihn auch nicht
            </button>
          </div>
        </div>
      )}

      {step === 'report' && (
        <div className="card ask">
          <p className="ask-question">Zu welchem Bereich gehört der Begriff vermutlich?</p>
          <div className="choice-grid">
            {domains.map((d) => (
              <button
                key={d.id}
                className="choice"
                disabled={busy}
                title={d.description ?? undefined}
                onClick={() => report(d)}
              >
                {d.name}
              </button>
            ))}
            <button className="choice choice-muted" disabled={busy} onClick={() => report(null)}>
              Weiß ich nicht
            </button>
          </div>
          <button className="btn btn-ghost" onClick={() => setStep('ask')} disabled={busy}>
            Zurück
          </button>
          {error && <p className="error-text">{error}</p>}
        </div>
      )}

      {step === 'reported' && (
        <div className="card success">
          <p className="ask-question">
            {reportedDomain
              ? `Danke! Wir sammeln den Begriff für den Bereich „${reportedDomain}“.`
              : 'Danke! Wir sammeln den Begriff und ordnen ihn einem Bereich zu.'}
          </p>
          <p className="hint">Sobald jemand ihn erklärt, findest du ihn hier und im Glossar.</p>
        </div>
      )}
    </section>
  );
}
