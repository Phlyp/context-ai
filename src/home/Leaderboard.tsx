import { useEffect, useState } from 'react';
import { fetchLeaderboard } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { formatPoints } from '../lib/format';
import type { LeaderboardRow, User } from '../lib/types';

// US-18: nur Teams, keine Personen. Sortiert nach Punkten gesamt.
export function Leaderboard({ user }: { user: User }) {
  const [rows, setRows] = useState<LeaderboardRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLeaderboard()
      .then(setRows)
      .catch((err) => setError(errorMessage(err)));
  }, []);

  const podium = rows?.slice(0, 3) ?? [];
  const rest = rows?.slice(3) ?? [];
  // Anzeige wie auf einem Podest: 2 – 1 – 3
  const podiumOrder = [podium[1], podium[0], podium[2]].filter(Boolean);

  const members = (n: number) => `${n} ${n === 1 ? 'Mitglied' : 'Mitglieder'}`;

  return (
    <section>
      <div className="page-head">
        <h1>Team-Leaderboard</h1>
        <p className="muted">
          Punkte gibt es für neue Erklärungen (100 P), gemeldete Begriffe (20 P) und Bewertungen (10 P). Gezeigt werden
          nur Teams, keine Personen.
        </p>
      </div>

      {error && <p className="error-text">{error}</p>}
      {!rows && !error && <p className="muted">Lädt …</p>}

      {podiumOrder.length > 0 && (
        <div className="podium">
          {podiumOrder.map((r) => {
            const place = podium.indexOf(r) + 1;
            return (
              <div key={r.team_id} className={`podium-place place-${place}`}>
                <div className="podium-team">
                  <span className="podium-rank">{r.rank}</span>
                  <strong>{r.team_name}</strong>
                  {r.team_id === user.team_id && <span className="chip chip-small">Dein Team</span>}
                  <span className="podium-points">{formatPoints(r.total_points)}</span>
                  <span className="muted small">{members(r.member_count)}</span>
                </div>
                <div className="podium-block">{place}</div>
              </div>
            );
          })}
        </div>
      )}

      {rest.length > 0 && (
        <ol className="ranking">
          {rest.map((r) => (
            <li key={r.team_id} className={`card ranking-row${r.team_id === user.team_id ? ' is-own' : ''}`}>
              <span className="ranking-rank">{r.rank}.</span>
              <span className="ranking-name">
                {r.team_name}
                {r.team_id === user.team_id && <span className="chip chip-small">Dein Team</span>}
              </span>
              <span className="muted small">{members(r.member_count)}</span>
              <strong>{formatPoints(r.total_points)}</strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
