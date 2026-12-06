import { useState, type FormEvent } from 'react';
import { addExplanation } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { useDomains } from '../lib/hooks';
import { usePoints } from '../lib/points';
import type { User } from '../lib/types';
import { BODY_MAX, BODY_MIN, parseAliases } from '../lib/validation';

interface Props {
  user: User;
  termName: string;
  initialDomainId: string | null;
  heading: string;
  onSaved: (explanationId: string) => void;
  onCancel?: () => void;
}

// US-11 und US-14: Erklärung (20–1000 Zeichen), Domäne (Pflicht), Quelle und Synonyme (optional).
export function ExplanationForm({ user, termName, initialDomainId, heading, onSaved, onCancel }: Props) {
  const domains = useDomains();
  const { afterAction } = usePoints();
  const [body, setBody] = useState('');
  const [domainId, setDomainId] = useState(initialDomainId ?? '');
  const [source, setSource] = useState('');
  const [aliases, setAliases] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const length = body.trim().length;
  const bodyError =
    length < BODY_MIN
      ? `Mindestens ${BODY_MIN} Zeichen (noch ${BODY_MIN - length}).`
      : length > BODY_MAX
        ? `Höchstens ${BODY_MAX} Zeichen.`
        : null;
  const domainError = domainId ? null : 'Bitte wähle eine Domäne.';

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (bodyError || domainError) return;
    setBusy(true);
    setError(null);
    try {
      const id = await addExplanation({
        userId: user.id,
        term: termName,
        body: body.trim(),
        domainId,
        source: source.trim() || null,
        aliases: parseAliases(aliases),
      });
      void afterAction();
      onSaved(id);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h3>{heading}</h3>

      <label className="field">
        <span className="field-label">Erklärung *</span>
        <textarea
          autoFocus
          rows={5}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Erkläre den Begriff so, wie du ihn einer neuen Kollegin erklären würdest."
        />
        <span className="field-foot">
          <span className="error-text">{submitted && bodyError}</span>
          <span className={`counter${length > BODY_MAX ? ' is-over' : ''}`}>
            {length}/{BODY_MAX}
          </span>
        </span>
      </label>

      <label className="field">
        <span className="field-label">Domäne *</span>
        <select value={domainId} onChange={(e) => setDomainId(e.target.value)}>
          <option value="">Bitte wählen …</option>
          {domains.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        {submitted && domainError && <span className="error-text">{domainError}</span>}
      </label>

      <label className="field">
        <span className="field-label">Quelle (optional)</span>
        <input
          value={source}
          onChange={(e) => setSource(e.target.value)}
          placeholder="z. B. Link oder „Team-Meeting“"
          maxLength={300}
        />
      </label>

      <label className="field">
        <span className="field-label">Synonyme / Abkürzungen (optional)</span>
        <input
          value={aliases}
          onChange={(e) => setAliases(e.target.value)}
          placeholder="mit Komma trennen, z. B. KST, Cost Center"
        />
      </label>

      <div className="actions">
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Speichert …' : 'Speichern · +100 P'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy}>
            Abbrechen
          </button>
        )}
      </div>
      {error && <p className="error-text">{error}</p>}
    </form>
  );
}
