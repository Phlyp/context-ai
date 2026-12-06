import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { fetchMyPoints, fetchTeamStanding } from './api';
import { formatPoints } from './format';
import type { LeaderboardRow, User } from './types';

// US-15/US-16: Punkte vergibt nur die Datenbank (Trigger). Nach einer Aktion wird der Stand neu
// geladen und die Differenz als "+X P" gezeigt. Gab es keine Punkte (z. B. Stimme geändert), gibt es keine Animation.

interface PointsContextValue {
  points: number | null;
  standing: LeaderboardRow | null;
  afterAction: () => Promise<void>;
}

const PointsContext = createContext<PointsContextValue>({
  points: null,
  standing: null,
  afterAction: async () => {},
});

export function PointsProvider({ user, children }: { user: User; children: ReactNode }) {
  const [points, setPoints] = useState<number | null>(null);
  const [standing, setStanding] = useState<LeaderboardRow | null>(null);
  const [toast, setToast] = useState<{ id: number; amount: number } | null>(null);
  const known = useRef<number | null>(null);

  /** Lädt den Stand neu und gibt die Differenz zum letzten bekannten Stand zurück. */
  const refresh = useCallback(async () => {
    const [mine, team] = await Promise.all([fetchMyPoints(user.id), fetchTeamStanding(user.team_id)]);
    const delta = known.current === null ? 0 : mine - known.current;
    known.current = mine;
    setPoints(mine);
    setStanding(team);
    return delta;
  }, [user.id, user.team_id]);

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const afterAction = useCallback(async () => {
    try {
      const delta = await refresh();
      if (delta > 0) setToast({ id: Date.now(), amount: delta });
    } catch {
      // Punktestand ist Nebensache, die Aktion selbst war erfolgreich.
    }
  }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <PointsContext.Provider value={{ points, standing, afterAction }}>
      {children}
      {toast && (
        <div className="points-toast" key={toast.id} role="status">
          +{formatPoints(toast.amount)}
        </div>
      )}
    </PointsContext.Provider>
  );
}

export function usePoints(): PointsContextValue {
  return useContext(PointsContext);
}
