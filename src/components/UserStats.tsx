import { formatPoints } from '../lib/format';
import { usePoints } from '../lib/points';

/** US-16: eigene Punkte (nur für mich sichtbar), Team und Platz. */
export function UserStats() {
  const { points, standing } = usePoints();
  return (
    <div className="user-stats">
      <span className="stat stat-points" title="Deine Punkte – nur für dich sichtbar">
        {points === null ? '–' : formatPoints(points)}
      </span>
      <span className="stat" title="Dein Team und sein Platz im Leaderboard">
        {standing ? `${standing.team_name} · Platz ${standing.rank}` : '…'}
      </span>
    </div>
  );
}
