// Datenformen der Supabase-Views und RPC-Funktionen (siehe schema.sql).

export type Grade = 'A' | 'B' | 'C' | 'D' | 'E';

export interface User {
  id: string;
  username: string;
  team_id: string;
}

export interface Team {
  id: string;
  name: string;
}

export interface Domain {
  id: string;
  name: string;
  description: string | null;
}

/** Zeile aus `terms` (Rückgabe von search_term). */
export interface Term {
  id: string;
  name: string;
  aliases: string[];
  domain_id: string | null;
}

/** View `explanation_scores`. */
export interface ExplanationScore {
  id: string;
  term_id: string;
  term_name: string;
  aliases: string[];
  domain_id: string | null;
  domain_name: string | null;
  body: string;
  source: string | null;
  expert_confirmed: boolean;
  confirmed_by: string | null;
  created_at: string;
  avg_score: number | null;
  vote_count: number;
  grade: Grade | null;
}

/** Rückgabe von my_votes. */
export interface MyVote {
  explanation_id: string;
  my_grade: Grade | null;
  is_mine: boolean;
}

/** Rückgabe von rate_explanation. */
export interface Score {
  avg_score: number | null;
  vote_count: number;
  grade: Grade | null;
}

/** View `glossary`. */
export interface GlossaryEntry {
  term_id: string;
  term_name: string;
  aliases: string[];
  domain_id: string | null;
  domain_name: string | null;
  best_explanation_id: string;
  best_body: string;
  best_grade: Grade | null;
  best_vote_count: number;
  explanation_count: number;
}

/** View `open_terms`. */
export interface OpenTerm {
  term_id: string;
  term_name: string;
  domain_id: string | null;
  domain_name: string | null;
  report_count: number;
  first_reported_at: string | null;
}

/** View `team_leaderboard`. */
export interface LeaderboardRow {
  team_id: string;
  team_name: string;
  total_points: number;
  member_count: number;
  rank: number;
}

/** Treffer aus der Free Dictionary API (wird nicht gespeichert). */
export interface DictionaryEntry {
  word: string;
  language: 'de' | 'en';
  partOfSpeech: string | null;
  definitions: string[];
  sourceUrl: string | null;
  license: string | null;
  licenseUrl: string | null;
}

/** Was die Oberfläche über einen Begriff wissen muss. */
export interface TermInfo {
  id: string;
  name: string;
  aliases: string[];
  domainId: string | null;
  domainName: string | null;
}
