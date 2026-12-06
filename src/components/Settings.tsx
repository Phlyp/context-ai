import { useEffect, useState } from 'react';
import { changeTeam, fetchTeams } from '../lib/api';
import { errorMessage } from '../lib/errors';
import { clearUser, saveUser } from '../lib/session';
import type { Team, User } from '../lib/types';

// US-03: Abmelden und Team wechseln. Bisherige Punkte bleiben beim alten Team (point_events.team_id).
export function Settings({ user, onClose }: { user: User; onClose: () => void }) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamId, setTeamId] = useState(user.team_id);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTeams()
      .then(setTeams)
      .catch((err) => setError(errorMessage(err)));
  }, []);

  async function saveTeam() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await saveUser(await changeTeam(user.id, teamId));
      setNotice('Team gewechselt. Neue Punkte zählen ab jetzt für dein neues Team.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card settings">
      <h2>Einstellungen</h2>
      <p>
        Angemeldet als <strong>{user.username}</strong>
      </p>

      <label className="field">
        <span className="field-label">Team wechseln</span>
        <select value={teamId} onChange={(e) => setTeamId(e.target.value)}>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </label>
      <p className="hint">Bereits gesammelte Punkte bleiben bei deinem bisherigen Team.</p>
      <div className="actions">
        <button className="btn btn-secondary" disabled={busy || teamId === user.team_id} onClick={saveTeam}>
          Team wechseln
        </button>
      </div>
      {notice && <p className="success-text">{notice}</p>}
      {error && <p className="error-text">{error}</p>}

      <hr />
      <div className="actions">
        <button className="btn btn-danger" onClick={() => clearUser()}>
          Abmelden
        </button>
        <button className="btn btn-ghost" onClick={onClose}>
          Fertig
        </button>
      </div>
    </section>
  );
}
