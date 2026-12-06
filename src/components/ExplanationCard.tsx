import { useState } from 'react';
import { errorMessage } from '../lib/errors';
import { formatDate, isUrl, scoreLabel } from '../lib/format';
import type { ExplanationScore, Grade } from '../lib/types';
import { GRADE_LABELS, GRADES, NutriScore } from './Grade';
import { CheckIcon } from './Icons';

interface Props {
  explanation: ExplanationScore;
  myGrade: Grade | null;
  isMine: boolean;
  highlight?: boolean;
  onRate: (grade: Grade) => Promise<void>;
}

// US-06: Text, Note, Stimmen, Quelle, Datum, "bestätigt". US-12: A–E bewerten.
export function ExplanationCard({ explanation: e, myGrade, isMine, highlight, onRate }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function rate(grade: Grade) {
    if (busy || grade === myGrade) return;
    setBusy(true);
    setError(null);
    try {
      await onRate(grade);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={`card explanation${highlight ? ' is-new' : ''}`}>
      <header className="explanation-head">
        <NutriScore grade={e.grade} />
        <span className="score-label">{scoreLabel(e.grade, e.vote_count)}</span>
      </header>

      {e.expert_confirmed && (
        <p className="badge badge-confirmed" title={e.confirmed_by ?? undefined}>
          <CheckIcon /> Bestätigt von Fachexpert:in{e.confirmed_by ? ` · ${e.confirmed_by}` : ''}
        </p>
      )}

      <p className="explanation-body">{e.body}</p>

      <p className="meta">
        <span>
          Quelle:{' '}
          {!e.source ? (
            'keine Angabe'
          ) : isUrl(e.source) ? (
            <a href={e.source} target="_blank" rel="noreferrer">
              {e.source.replace(/^https?:\/\//, '')}
            </a>
          ) : (
            e.source
          )}
        </span>
        <span>{formatDate(e.created_at)}</span>
      </p>

      {isMine ? (
        <p className="hint">Das ist deine Erklärung. Die eigene Erklärung kannst du nicht bewerten.</p>
      ) : (
        <div className="rate">
          <span className="rate-label">{myGrade ? 'Deine Bewertung' : 'Wie hilfreich?'}</span>
          <div className="rate-buttons">
            {GRADES.map((g) => (
              <button
                key={g}
                type="button"
                className={`rate-btn grade-${g}${myGrade === g ? ' is-selected' : ''}${myGrade && myGrade !== g ? ' is-dim' : ''}`}
                title={`${g} = ${GRADE_LABELS[g]}`}
                aria-pressed={myGrade === g}
                disabled={busy}
                onClick={() => rate(g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      )}
      {error && <p className="error-text">{error}</p>}
    </article>
  );
}
