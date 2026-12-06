import { useState, type FormEvent } from 'react';
import { fetchTeams, loginUser } from '../lib/api';
import { errorMessage, toAppError } from '../lib/errors';
import { saveUser } from '../lib/session';
import type { Team } from '../lib/types';
import { USERNAME_RE } from '../lib/validation';

// US-01: nur Username, kein Passwort. US-02: neuer Username -> Team wählen.
export function Login() {
  const [username, setUsername] = useState('');
  const [step, setStep] = useState<'name' | 'team'>('name');
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamId, setTeamId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitName(e: FormEvent) {
    e.preventDefault();
    const name = username.trim();
    if (!USERNAME_RE.test(name)) {
      setError(toAppError('INVALID_USERNAME').message);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const user = await loginUser(name).catch((err) => {
        if (toAppError(err).code === 'TEAM_REQUIRED') return null;
        throw err;
      });
      if (user) {
        await saveUser(user);
        return;
      }
      setTeams(await fetchTeams());
      setStep('team');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function submitTeam(e: FormEvent) {
    e.preventDefault();
    if (!teamId) {
      setError('Bitte wähle ein Team.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await saveUser(await loginUser(username.trim(), teamId));
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <div className="login-brand">
        <span className="logo">c</span>
        <h1>context.ai</h1>
        <p className="muted">Firmensprache in Sekunden verstehen.</p>
      </div>

      {step === 'name' ? (
        <form className="card form" onSubmit={submitName}>
          <label className="field">
            <span className="field-label">Username</span>
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="z. B. anna.k"
              autoComplete="username"
              maxLength={30}
            />
          </label>
          <button className="btn btn-primary" disabled={busy || !username.trim()}>
            {busy ? 'Einen Moment …' : 'Weiter'}
          </button>
          {error && <p className="error-text">{error}</p>}
        </form>
      ) : (
        <form className="card form" onSubmit={submitTeam}>
          <p>
            Willkommen, <strong>{username.trim()}</strong>! Zu welchem Team gehörst du? Deine Punkte zählen für dein
            Team.
          </p>
          <div className="choice-list" role="radiogroup">
            {teams.map((t) => (
              <label key={t.id} className={`choice${teamId === t.id ? ' is-selected' : ''}`}>
                <input
                  type="radio"
                  name="team"
                  value={t.id}
                  checked={teamId === t.id}
                  onChange={() => setTeamId(t.id)}
                />
                {t.name}
              </label>
            ))}
          </div>
          <div className="actions">
            <button className="btn btn-primary" disabled={busy || !teamId}>
              {busy ? 'Einen Moment …' : 'Los geht’s'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setStep('name');
                setError(null);
              }}
            >
              Zurück
            </button>
          </div>
          {error && <p className="error-text">{error}</p>}
        </form>
      )}
    </div>
  );
}
