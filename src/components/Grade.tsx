import type { Grade } from '../lib/types';

export const GRADES: Grade[] = ['A', 'B', 'C', 'D', 'E'];

export const GRADE_LABELS: Record<Grade, string> = {
  A: 'sehr hilfreich',
  B: 'hilfreich',
  C: 'teilweise hilfreich',
  D: 'kaum hilfreich',
  E: 'falsch oder unbrauchbar',
};

/** Note A–E als Leiste im Stil des Nutri-Scores. Ohne Note: graue Leiste. */
export function NutriScore({ grade, size = 'md' }: { grade: Grade | null; size?: 'sm' | 'md' }) {
  return (
    <span
      className={`nutri nutri-${size}${grade ? '' : ' is-empty'}`}
      role="img"
      aria-label={grade ? `Note ${grade}` : 'Noch nicht bewertet'}
    >
      {GRADES.map((g) => (
        <span key={g} className={`nutri-cell grade-${g}${grade === g ? ' is-active' : ''}`}>
          {g}
        </span>
      ))}
    </span>
  );
}
