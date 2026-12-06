// Die Datenbank meldet Fehler als Klartext-Code (z. B. TEAM_REQUIRED), hier wird daraus eine Meldung.
const MESSAGES: Record<string, string> = {
  TEAM_REQUIRED: 'Bitte wähle ein Team.',
  INVALID_USERNAME:
    'Der Username muss 3–30 Zeichen lang sein und darf nur Buchstaben, Ziffern, Punkt, Bindestrich und Unterstrich enthalten.',
  DOMAIN_REQUIRED: 'Bitte wähle eine Domäne.',
  ALREADY_EXPLAINED: 'Du hast diesen Begriff schon erklärt. Pro Begriff ist eine Erklärung möglich.',
  OWN_EXPLANATION: 'Deine eigene Erklärung kannst du nicht bewerten.',
  INVALID_GRADE: 'Erlaubt sind nur die Noten A bis E.',
  EMPTY_TERM: 'Der Begriff ist leer.',
  USER_NOT_FOUND: 'Dein Nutzer wurde nicht gefunden. Bitte melde dich neu an.',
};

const NETWORK = 'Keine Verbindung zur Datenbank. Prüfe deine Internetverbindung und versuche es erneut.';
const UNKNOWN = 'Etwas ist schiefgelaufen. Bitte versuche es erneut.';
export const CONFIG_MISSING =
  'Die Extension ist noch nicht eingerichtet: VITE_SUPABASE_URL oder VITE_SUPABASE_ANON_KEY fehlt in der .env. Danach neu bauen.';

export class AppError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;
  const raw =
    typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message: unknown }).message)
      : String(err);
  const code = Object.keys(MESSAGES).find((c) => raw.includes(c));
  if (code) return new AppError(code, MESSAGES[code]);
  if (/fetch|network|timeout/i.test(raw)) return new AppError('NETWORK', NETWORK);
  console.error('[context.ai]', err);
  return new AppError('UNKNOWN', UNKNOWN);
}

export function errorMessage(err: unknown): string {
  return toAppError(err).message;
}
