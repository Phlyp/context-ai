import type { PostgrestError } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { toAppError } from './errors';
import type {
  Domain,
  ExplanationScore,
  GlossaryEntry,
  Grade,
  LeaderboardRow,
  MyVote,
  OpenTerm,
  Score,
  Team,
  Term,
  User,
} from './types';

// Lesen nur über Views (und teams/domains), schreiben nur über RPC-Funktionen.

function unwrap<T>(res: { data: unknown; error: PostgrestError | null }): T {
  if (res.error) throw toAppError(res.error);
  return res.data as T;
}

function toUser(row: User): User {
  return { id: row.id, username: row.username, team_id: row.team_id };
}

// ----- Stammdaten -----

export async function fetchTeams(): Promise<Team[]> {
  return unwrap(await supabase.from('teams').select('id, name').order('name'));
}

let domainsCache: Promise<Domain[]> | null = null;

export function fetchDomains(): Promise<Domain[]> {
  if (!domainsCache) {
    const request = (async () =>
      unwrap<Domain[]>(await supabase.from('domains').select('id, name, description').order('name')))();
    request.catch(() => (domainsCache = null));
    domainsCache = request;
  }
  return domainsCache;
}

// ----- Anmeldung (US-01 bis US-03) -----

/** Meldet an oder legt an. Neuer Username ohne Team -> AppError TEAM_REQUIRED. */
export async function loginUser(username: string, teamId: string | null = null): Promise<User> {
  return toUser(unwrap(await supabase.rpc('login_user', { p_username: username, p_team_id: teamId })));
}

export async function changeTeam(userId: string, teamId: string): Promise<User> {
  return toUser(unwrap(await supabase.rpc('change_team', { p_user_id: userId, p_team_id: teamId })));
}

// ----- Nachschlagen (US-04 bis US-08) -----

/** Sucht über Name und Synonyme. Die Suche wird anonym gezählt. */
export async function searchTerm(query: string): Promise<Term | null> {
  const terms = unwrap<Term[] | null>(await supabase.rpc('search_term', { p_query: query }));
  return terms?.[0] ?? null;
}

/** Reihenfolge US-06: bestätigte zuerst, dann Durchschnitt, dann Anzahl Stimmen. */
export async function fetchExplanations(termId: string): Promise<ExplanationScore[]> {
  return unwrap(
    await supabase
      .from('explanation_scores')
      .select('*')
      .eq('term_id', termId)
      .order('expert_confirmed', { ascending: false })
      .order('avg_score', { ascending: false, nullsFirst: false })
      .order('vote_count', { ascending: false })
      .order('created_at', { ascending: true }),
  );
}

export async function fetchExplanation(id: string): Promise<ExplanationScore> {
  return unwrap(await supabase.from('explanation_scores').select('*').eq('id', id).single());
}

export async function fetchMyVotes(userId: string, termId: string): Promise<MyVote[]> {
  return unwrap(await supabase.rpc('my_votes', { p_user_id: userId, p_term_id: termId }));
}

// ----- Beitragen (US-10 bis US-14) -----

export async function reportUnknownTerm(userId: string, term: string, domainId: string | null): Promise<string> {
  return unwrap(
    await supabase.rpc('report_unknown_term', { p_user_id: userId, p_term: term, p_domain_id: domainId }),
  );
}

export interface NewExplanation {
  userId: string;
  term: string;
  body: string;
  domainId: string;
  source: string | null;
  aliases: string[];
}

export async function addExplanation(e: NewExplanation): Promise<string> {
  const id = unwrap<string>(
    await supabase.rpc('add_explanation', {
      p_user_id: e.userId,
      p_term: e.term,
      p_body: e.body,
      p_domain_id: e.domainId,
      p_source: e.source,
      p_aliases: e.aliases,
    }),
  );
  glossaryCache = null;
  return id;
}

export async function rateExplanation(userId: string, explanationId: string, grade: Grade): Promise<Score> {
  const rows = unwrap<Score[]>(
    await supabase.rpc('rate_explanation', { p_user_id: userId, p_explanation_id: explanationId, p_grade: grade }),
  );
  return rows[0];
}

// ----- Punkte (US-15, US-16) -----

export async function fetchMyPoints(userId: string): Promise<number> {
  return unwrap(await supabase.rpc('my_points', { p_user_id: userId }));
}

export async function fetchTeamStanding(teamId: string): Promise<LeaderboardRow | null> {
  return unwrap(await supabase.from('team_leaderboard').select('*').eq('team_id', teamId).maybeSingle());
}

// ----- Homepage (US-17 bis US-19) -----

let glossaryCache: Promise<GlossaryEntry[]> | null = null;

/** Glossar, gecacht für die Suchvorschläge. `fresh` lädt neu. */
export function fetchGlossary(fresh = false): Promise<GlossaryEntry[]> {
  if (fresh || !glossaryCache) {
    const request = (async () =>
      unwrap<GlossaryEntry[]>(await supabase.from('glossary').select('*').order('term_name')))();
    request.catch(() => (glossaryCache = null));
    glossaryCache = request;
  }
  return glossaryCache;
}

export async function fetchLeaderboard(): Promise<LeaderboardRow[]> {
  return unwrap(
    await supabase
      .from('team_leaderboard')
      .select('*')
      .order('total_points', { ascending: false })
      .order('team_name'),
  );
}

export async function fetchOpenTerms(): Promise<OpenTerm[]> {
  return unwrap(
    await supabase
      .from('open_terms')
      .select('*')
      .order('report_count', { ascending: false })
      .order('first_reported_at', { ascending: true }),
  );
}
