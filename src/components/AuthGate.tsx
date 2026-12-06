import { useEffect, useRef, type ReactNode } from 'react';
import { loginUser } from '../lib/api';
import { CONFIG_MISSING, toAppError } from '../lib/errors';
import { clearUser, saveUser, useStoredUser } from '../lib/session';
import { configMissing } from '../lib/supabase';
import type { User } from '../lib/types';
import { Login } from './Login';

/** Zeigt die Anmeldung, bis ein Nutzer gespeichert ist (US-01, US-02). */
export function AuthGate({ children }: { children: (user: User) => ReactNode }) {
  const user = useStoredUser();
  const synced = useRef(false);

  // Gespeicherten Nutzer einmal mit der Datenbank abgleichen (Teamwechsel woanders, DB neu aufgesetzt).
  useEffect(() => {
    if (!user || synced.current) return;
    synced.current = true;
    loginUser(user.username)
      .then((fresh) => {
        if (fresh.id !== user.id || fresh.team_id !== user.team_id) return saveUser(fresh);
      })
      .catch((err) => {
        if (toAppError(err).code === 'TEAM_REQUIRED') return clearUser();
      });
  }, [user]);

  if (configMissing) return <p className="notice notice-error">{CONFIG_MISSING}</p>;
  if (user === undefined) return <p className="muted center">Lädt …</p>;
  if (!user) return <Login />;
  return <>{children(user)}</>;
}
