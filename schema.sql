-- =====================================================================
-- context.ai MVP – Datenbankschema für Supabase (PostgreSQL 15+)
-- Ausführen im Supabase SQL Editor, danach 02_mock_data.sql.
--
-- ACHTUNG: Das Skript ist wiederholbar und löscht dafür zuerst alle
-- context.ai-Tabellen samt Daten.
--
-- Zugriffskonzept (MVP, ohne Authentifizierung):
--   * Die Extension nutzt den anon-Key.
--   * Lesen nur über die Views und die Tabellen teams/domains.
--   * Schreiben nur über RPC-Funktionen (supabase.rpc(...)).
--   * Punkte vergeben ausschließlich Trigger in der Datenbank.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Aufräumen (macht das Skript wiederholbar)
-- ---------------------------------------------------------------------
drop view  if exists public.team_leaderboard, public.open_terms, public.glossary, public.explanation_scores cascade;
drop table if exists public.lookups, public.point_events, public.unknown_term_reports,
                     public.ratings, public.explanations, public.terms,
                     public.users, public.domains, public.teams cascade;
drop function if exists public.grade_from_avg(numeric) cascade;
drop function if exists public.find_term_id(text) cascade;
drop function if exists public.award_points(uuid, text, int, uuid) cascade;
drop function if exists public.login_user(text, uuid) cascade;
drop function if exists public.change_team(uuid, uuid) cascade;
drop function if exists public.search_term(text) cascade;
drop function if exists public.report_unknown_term(uuid, text, uuid) cascade;
drop function if exists public.add_explanation(uuid, text, text, uuid, text, text[]) cascade;
drop function if exists public.rate_explanation(uuid, uuid, text) cascade;
drop function if exists public.my_votes(uuid, uuid) cascade;
drop function if exists public.my_points(uuid) cascade;
drop function if exists public.trg_ratings_no_self_vote() cascade;
drop function if exists public.trg_points_explanation() cascade;
drop function if exists public.trg_points_report() cascade;
drop function if exists public.trg_points_rating() cascade;

-- ---------------------------------------------------------------------
-- 1. Tabellen
-- ---------------------------------------------------------------------

-- Teams sammeln Punkte und erscheinen im Leaderboard.
create table public.teams (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique check (char_length(btrim(name)) between 2 and 50),
  created_at  timestamptz not null default now()
);

-- Fachbereiche, denen Begriffe zugeordnet werden.
create table public.domains (
  id           uuid primary key default gen_random_uuid(),
  name         text not null unique check (char_length(btrim(name)) between 2 and 50),
  description  text,
  created_at   timestamptz not null default now()
);

-- Nutzer: nur Username + Team, kein Passwort (MVP).
create table public.users (
  id          uuid primary key default gen_random_uuid(),
  username    text not null check (username ~ '^[A-Za-z0-9._-]{3,30}$'),
  team_id     uuid not null references public.teams(id),
  created_at  timestamptz not null default now()
);
create unique index users_username_lower_idx on public.users (lower(username));

-- Begriffe. Ohne Erklärung gilt ein Begriff als "offen".
create table public.terms (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(btrim(name)) between 1 and 60),
  aliases     text[] not null default '{}',          -- Abkürzungen, Synonyme
  domain_id   uuid references public.domains(id) on delete set null,
  created_by  uuid references public.users(id) on delete set null,
  created_at  timestamptz not null default now()
);
create unique index terms_name_lower_idx on public.terms (lower(name));
create index terms_aliases_idx on public.terms using gin (aliases);

-- Erklärungen. Ein Begriff kann mehrere haben, ein Nutzer schreibt max. eine pro Begriff.
create table public.explanations (
  id                uuid primary key default gen_random_uuid(),
  term_id           uuid not null references public.terms(id) on delete cascade,
  author_id         uuid references public.users(id) on delete set null,  -- null = Import (z. B. Wiki)
  body              text not null check (char_length(btrim(body)) between 20 and 1000),
  source            text,                                                 -- z. B. Link oder "Team-Meeting"
  expert_confirmed  boolean not null default false,
  confirmed_by      text,                                                 -- z. B. "Fachbereich Vertrieb"
  created_at        timestamptz not null default now(),
  unique (term_id, author_id)
);
create index explanations_term_idx on public.explanations (term_id);

-- Bewertungen A–E, gespeichert als 5–1. Eine Stimme pro Nutzer und Erklärung.
create table public.ratings (
  id              uuid primary key default gen_random_uuid(),
  explanation_id  uuid not null references public.explanations(id) on delete cascade,
  user_id         uuid not null references public.users(id) on delete cascade,
  score           smallint not null check (score between 1 and 5),        -- A=5, B=4, C=3, D=2, E=1
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (explanation_id, user_id)
);

-- Meldungen "Ich kenne diesen Begriff nicht".
create table public.unknown_term_reports (
  id          uuid primary key default gen_random_uuid(),
  term_id     uuid not null references public.terms(id) on delete cascade,
  user_id     uuid not null references public.users(id) on delete cascade,
  domain_id   uuid references public.domains(id) on delete set null,      -- null = "Weiß ich nicht"
  created_at  timestamptz not null default now(),
  unique (term_id, user_id)
);

-- Jede Punktevergabe als eigener Eintrag. team_id wird beim Vergeben festgehalten,
-- damit Punkte bei einem Teamwechsel beim alten Team bleiben.
create table public.point_events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.users(id) on delete cascade,
  team_id     uuid not null references public.teams(id) on delete cascade,
  action      text not null check (action in ('explanation_written', 'term_reported',
                                              'rating_given', 'explanation_rated_good')),
  points      int  not null,
  ref_id      uuid,                                                       -- Erklärung oder Begriff
  created_at  timestamptz not null default now()
);
create index point_events_team_idx on public.point_events (team_id);
create index point_events_user_idx on public.point_events (user_id);

-- Nachschlage-Statistik. Bewusst OHNE user_id: Nachschlagen bleibt privat.
create table public.lookups (
  id          bigint generated always as identity primary key,
  query       text not null,
  term_id     uuid references public.terms(id) on delete set null,
  found       boolean not null,                                           -- Begriff mit Erklärung gefunden
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. Hilfsfunktionen
-- ---------------------------------------------------------------------

-- Durchschnitt (1–5) -> Note A–E
create function public.grade_from_avg(p_avg numeric)
returns text language sql immutable as $$
  select case
    when p_avg is null then null
    when p_avg >= 4.5 then 'A'
    when p_avg >= 3.5 then 'B'
    when p_avg >= 2.5 then 'C'
    when p_avg >= 1.5 then 'D'
    else 'E'
  end
$$;

-- Begriff über Name oder Synonym finden (ohne Groß-/Kleinschreibung)
create function public.find_term_id(p_name text)
returns uuid language sql stable set search_path = public as $$
  select t.id
  from terms t
  where lower(t.name) = lower(p_name)
     or exists (select 1 from unnest(t.aliases) a where lower(a) = lower(p_name))
  order by (lower(t.name) = lower(p_name)) desc   -- exakter Name vor Synonym
  limit 1
$$;

create function public.award_points(p_user uuid, p_action text, p_points int, p_ref uuid)
returns void language sql security definer set search_path = public as $$
  insert into point_events (user_id, team_id, action, points, ref_id)
  select u.id, u.team_id, p_action, p_points, p_ref
  from users u where u.id = p_user
$$;

-- ---------------------------------------------------------------------
-- 3. Trigger: Regeln und Punkte
--    Erklärung schreiben           +100
--    Unbekannten Begriff melden     +20
--    Erklärung bewerten (1. Stimme) +10
--    Eigene Erklärung bekommt A/B    +5 an den Autor
-- ---------------------------------------------------------------------

create function public.trg_ratings_no_self_vote()
returns trigger language plpgsql set search_path = public as $$
begin
  if exists (select 1 from explanations e
             where e.id = new.explanation_id and e.author_id = new.user_id) then
    raise exception 'OWN_EXPLANATION' using hint = 'Die eigene Erklärung kann nicht bewertet werden.';
  end if;
  return new;
end $$;

create trigger ratings_no_self_vote
before insert or update on public.ratings
for each row execute function public.trg_ratings_no_self_vote();

create function public.trg_points_explanation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.author_id is not null then
    perform award_points(new.author_id, 'explanation_written', 100, new.id);
  end if;
  return new;
end $$;

create trigger points_explanation
after insert on public.explanations
for each row execute function public.trg_points_explanation();

create function public.trg_points_report()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform award_points(new.user_id, 'term_reported', 20, new.term_id);
  return new;
end $$;

create trigger points_report
after insert on public.unknown_term_reports
for each row execute function public.trg_points_report();

-- Feuert nur bei der ERSTEN Stimme (INSERT). Eine geänderte Stimme ist ein UPDATE.
create function public.trg_points_rating()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_author uuid;
begin
  perform award_points(new.user_id, 'rating_given', 10, new.explanation_id);
  if new.score >= 4 then
    select author_id into v_author from explanations where id = new.explanation_id;
    if v_author is not null then
      perform award_points(v_author, 'explanation_rated_good', 5, new.explanation_id);
    end if;
  end if;
  return new;
end $$;

create trigger points_rating
after insert on public.ratings
for each row execute function public.trg_points_rating();

-- ---------------------------------------------------------------------
-- 4. Views (lesen über die API, z. B. supabase.from('glossary').select())
-- ---------------------------------------------------------------------

-- Alle Erklärungen mit Note. Autor wird bewusst nicht ausgegeben.
create view public.explanation_scores as
select
  e.id,
  e.term_id,
  t.name                               as term_name,
  t.aliases,
  t.domain_id,
  d.name                               as domain_name,
  e.body,
  e.source,
  e.expert_confirmed,
  e.confirmed_by,
  e.created_at,
  round(avg(r.score)::numeric, 2)      as avg_score,
  count(r.id)::int                     as vote_count,
  public.grade_from_avg(avg(r.score))  as grade
from public.explanations e
join public.terms t        on t.id = e.term_id
left join public.domains d on d.id = t.domain_id
left join public.ratings r on r.explanation_id = e.id
group by e.id, t.id, d.id;

-- Glossar: ein Eintrag pro erklärtem Begriff mit der besten Erklärung.
create view public.glossary as
select distinct on (es.term_id)
  es.term_id,
  es.term_name,
  es.aliases,
  es.domain_id,
  es.domain_name,
  es.id          as best_explanation_id,
  es.body        as best_body,
  es.grade       as best_grade,
  es.vote_count  as best_vote_count,
  (select count(*) from public.explanations x where x.term_id = es.term_id)::int as explanation_count
from public.explanation_scores es
order by es.term_id, es.expert_confirmed desc, es.avg_score desc nulls last, es.vote_count desc;

-- Offene Begriffe (noch ohne Erklärung) mit Anzahl der Meldungen.
create view public.open_terms as
select
  t.id            as term_id,
  t.name          as term_name,
  t.domain_id,
  d.name          as domain_name,
  count(r.id)::int as report_count,
  min(r.created_at) as first_reported_at
from public.terms t
left join public.domains d on d.id = t.domain_id
left join public.unknown_term_reports r on r.term_id = t.id
where not exists (select 1 from public.explanations e where e.term_id = t.id)
group by t.id, d.id;

-- Leaderboard nur auf Team-Ebene, keine Personen.
create view public.team_leaderboard as
select
  t.id                                  as team_id,
  t.name                                as team_name,
  coalesce(p.points, 0)::int            as total_points,
  coalesce(m.members, 0)::int           as member_count,
  rank() over (order by coalesce(p.points, 0) desc)::int as rank
from public.teams t
left join (select team_id, sum(points) as points from public.point_events group by team_id) p on p.team_id = t.id
left join (select team_id, count(*)    as members from public.users        group by team_id) m on m.team_id = t.id;

-- ---------------------------------------------------------------------
-- 5. RPC-Funktionen (schreiben über die API, z. B. supabase.rpc('login_user', {...}))
-- ---------------------------------------------------------------------

-- US-01/US-02: Anmelden oder neu anlegen.
-- Unbekannter Username ohne Team -> Fehler TEAM_REQUIRED, dann Team wählen und erneut aufrufen.
create function public.login_user(p_username text, p_team_id uuid default null)
returns public.users language plpgsql security definer set search_path = public as $$
declare
  v_name text := btrim(p_username);
  v_user users;
begin
  select * into v_user from users where lower(username) = lower(v_name);
  if found then
    return v_user;
  end if;
  if v_name is null or v_name !~ '^[A-Za-z0-9._-]{3,30}$' then
    raise exception 'INVALID_USERNAME' using hint = '3–30 Zeichen: Buchstaben, Ziffern, Punkt, Bindestrich, Unterstrich.';
  end if;
  if p_team_id is null then
    raise exception 'TEAM_REQUIRED' using hint = 'Neuer Username: bitte ein Team wählen.';
  end if;
  insert into users (username, team_id) values (v_name, p_team_id) returning * into v_user;
  return v_user;
end $$;

-- US-03: Team wechseln (bisherige Punkte bleiben beim alten Team).
create function public.change_team(p_user_id uuid, p_team_id uuid)
returns public.users language plpgsql security definer set search_path = public as $$
declare v_user users;
begin
  update users set team_id = p_team_id where id = p_user_id returning * into v_user;
  if not found then
    raise exception 'USER_NOT_FOUND';
  end if;
  return v_user;
end $$;

-- US-04/05/06/08: Begriff suchen. Protokolliert das Nachschlagen anonym (ohne Nutzer).
-- Danach Erklärungen laden: from('explanation_scores').select().eq('term_id', id)
create function public.search_term(p_query text)
returns setof public.terms language plpgsql security definer set search_path = public as $$
declare
  v_q    text := left(btrim(p_query, E' \t\r\n.,;:!?"()[]{}'), 60);
  v_term uuid;
begin
  if v_q is null or v_q = '' then
    return;
  end if;
  v_term := find_term_id(v_q);
  insert into lookups (query, term_id, found)
  values (lower(v_q), v_term,
          v_term is not null and exists (select 1 from explanations e where e.term_id = v_term));
  return query select * from terms where id = v_term;
end $$;

-- US-10: Unbekannten Begriff melden. Legt den Begriff an, falls nötig. Gibt die term_id zurück.
create function public.report_unknown_term(p_user_id uuid, p_term text, p_domain_id uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_name text := left(btrim(p_term), 60);
  v_term uuid;
begin
  if v_name is null or v_name = '' then
    raise exception 'EMPTY_TERM';
  end if;
  v_term := find_term_id(v_name);
  if v_term is null then
    insert into terms (name, domain_id, created_by)
    values (v_name, p_domain_id, p_user_id)
    returning id into v_term;
  elsif p_domain_id is not null then
    update terms set domain_id = p_domain_id where id = v_term and domain_id is null;
  end if;
  insert into unknown_term_reports (term_id, user_id, domain_id)
  values (v_term, p_user_id, p_domain_id)
  on conflict (term_id, user_id) do nothing;          -- zweite Meldung: keine Punkte
  return v_term;
end $$;

-- US-11/US-14: Erklärung schreiben. Legt den Begriff an, falls nötig. Gibt die explanation_id zurück.
create function public.add_explanation(
  p_user_id   uuid,
  p_term      text,
  p_body      text,
  p_domain_id uuid   default null,
  p_source    text   default null,
  p_aliases   text[] default '{}'
)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_name text := left(btrim(p_term), 60);
  v_term uuid;
  v_expl uuid;
begin
  if v_name is null or v_name = '' then
    raise exception 'EMPTY_TERM';
  end if;
  v_term := find_term_id(v_name);
  if v_term is null then
    if p_domain_id is null then
      raise exception 'DOMAIN_REQUIRED' using hint = 'Neuer Begriff: bitte eine Domäne wählen.';
    end if;
    insert into terms (name, domain_id, created_by, aliases)
    values (v_name, p_domain_id, p_user_id, coalesce(p_aliases, '{}'))
    returning id into v_term;
  else
    update terms
    set domain_id = coalesce(domain_id, p_domain_id),
        aliases   = array(select distinct a from unnest(aliases || coalesce(p_aliases, '{}')) a
                          where btrim(a) <> '' and lower(a) <> lower(terms.name))
    where id = v_term;
  end if;
  begin
    insert into explanations (term_id, author_id, body, source)
    values (v_term, p_user_id, btrim(p_body), nullif(btrim(p_source), ''))
    returning id into v_expl;
  exception when unique_violation then
    raise exception 'ALREADY_EXPLAINED' using hint = 'Du hast diesen Begriff schon erklärt.';
  end;
  return v_expl;
end $$;

-- US-12/US-13: Bewerten mit 'A'–'E'. Erneuter Aufruf ändert die Stimme.
-- Gibt die neue Note der Erklärung zurück.
create function public.rate_explanation(p_user_id uuid, p_explanation_id uuid, p_grade text)
returns table (avg_score numeric, vote_count int, grade text)
language plpgsql security definer set search_path = public as $$
declare v_score smallint;
begin
  v_score := case upper(btrim(p_grade))
               when 'A' then 5 when 'B' then 4 when 'C' then 3 when 'D' then 2 when 'E' then 1
             end;
  if v_score is null then
    raise exception 'INVALID_GRADE' using hint = 'Erlaubt sind A, B, C, D, E.';
  end if;
  insert into ratings (explanation_id, user_id, score)
  values (p_explanation_id, p_user_id, v_score)
  on conflict (explanation_id, user_id)
  do update set score = excluded.score, updated_at = now();
  return query
    select es.avg_score, es.vote_count, es.grade
    from explanation_scores es where es.id = p_explanation_id;
end $$;

-- Für das Side Panel: eigene Stimme und "ist meine Erklärung" je Erklärung eines Begriffs.
create function public.my_votes(p_user_id uuid, p_term_id uuid)
returns table (explanation_id uuid, my_grade text, is_mine boolean)
language sql stable security definer set search_path = public as $$
  select e.id,
         case r.score when 5 then 'A' when 4 then 'B' when 3 then 'C' when 2 then 'D' when 1 then 'E' end,
         e.author_id is not distinct from p_user_id
  from explanations e
  left join ratings r on r.explanation_id = e.id and r.user_id = p_user_id
  where e.term_id = p_term_id
$$;

-- US-16: eigener Punktestand (nur für den Nutzer selbst).
create function public.my_points(p_user_id uuid)
returns int language sql stable security definer set search_path = public as $$
  select coalesce(sum(points), 0)::int from point_events where user_id = p_user_id
$$;

-- ---------------------------------------------------------------------
-- 6. Rechte und Row Level Security
-- ---------------------------------------------------------------------
alter table public.teams                enable row level security;
alter table public.domains              enable row level security;
alter table public.users                enable row level security;
alter table public.terms                enable row level security;
alter table public.explanations         enable row level security;
alter table public.ratings              enable row level security;
alter table public.unknown_term_reports enable row level security;
alter table public.point_events         enable row level security;
alter table public.lookups              enable row level security;

-- Supabase gibt anon/authenticated standardmäßig Rechte auf neue Objekte. Erst alles entziehen …
-- (nur die context.ai-Objekte, andere Tabellen im Projekt bleiben unberührt)
revoke all on public.teams, public.domains, public.users, public.terms, public.explanations,
              public.ratings, public.unknown_term_reports, public.point_events, public.lookups,
              public.explanation_scores, public.glossary, public.open_terms, public.team_leaderboard
  from anon, authenticated;
revoke all on function
  public.grade_from_avg(numeric),
  public.find_term_id(text),
  public.award_points(uuid, text, int, uuid),
  public.trg_ratings_no_self_vote(),
  public.trg_points_explanation(),
  public.trg_points_report(),
  public.trg_points_rating(),
  public.login_user(text, uuid),
  public.change_team(uuid, uuid),
  public.search_term(text),
  public.report_unknown_term(uuid, text, uuid),
  public.add_explanation(uuid, text, text, uuid, text, text[]),
  public.rate_explanation(uuid, uuid, text),
  public.my_votes(uuid, uuid),
  public.my_points(uuid)
from public, anon, authenticated;

-- … dann gezielt freigeben.
grant usage on schema public to anon, authenticated;

create policy "teams lesbar"   on public.teams   for select to anon, authenticated using (true);
create policy "domains lesbar" on public.domains for select to anon, authenticated using (true);
create policy "terms lesbar"   on public.terms   for select to anon, authenticated using (true);
grant select on public.teams, public.domains, public.terms to anon, authenticated;

-- Views laufen mit den Rechten des Owners und lesen so die geschützten Tabellen.
grant select on public.explanation_scores, public.glossary,
                public.open_terms, public.team_leaderboard to anon, authenticated;

grant execute on function
  public.grade_from_avg(numeric),
  public.login_user(text, uuid),
  public.change_team(uuid, uuid),
  public.search_term(text),
  public.report_unknown_term(uuid, text, uuid),
  public.add_explanation(uuid, text, text, uuid, text, text[]),
  public.rate_explanation(uuid, uuid, text),
  public.my_votes(uuid, uuid),
  public.my_points(uuid)
to anon, authenticated;