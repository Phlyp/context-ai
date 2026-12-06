-- =====================================================================
-- context.ai MVP – Mock-Daten (fiktives Unternehmen)
-- Voraussetzung: 01_schema.sql wurde ausgeführt.
-- Punkte entstehen automatisch über die Trigger beim Einfügen.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- Teams
-- ---------------------------------------------------------------------
insert into public.teams (name) values
  ('Team Atlas'),
  ('Team Bolt'),
  ('Team Comet'),
  ('Team Delta'),
  ('Team Echo');

-- ---------------------------------------------------------------------
-- Domänen
-- ---------------------------------------------------------------------
insert into public.domains (name, description) values
  ('Vertrieb',  'Kunden, Angebote, CRM'),
  ('IT',        'Entwicklung, Betrieb, Tools'),
  ('Finanzen',  'Buchhaltung, Controlling, Einkauf'),
  ('Personal',  'HR, Onboarding, Arbeitszeit'),
  ('Produkt',   'Produktmanagement, Projekte, Launches'),
  ('Logistik',  'Lager, Transport, Rampen'),
  ('Allgemein', 'Firmenweite Begriffe und Gepflogenheiten');

-- ---------------------------------------------------------------------
-- Nutzer (nur Username + Team)
-- ---------------------------------------------------------------------
insert into public.users (username, team_id)
select v.username, t.id
from (values
  ('anna.k',   'Team Atlas'),
  ('hannah.w', 'Team Atlas'),
  ('mo.t',     'Team Atlas'),
  ('ben_m',    'Team Bolt'),
  ('emil.r',   'Team Bolt'),
  ('deniz',    'Team Bolt'),
  ('carla.s',  'Team Comet'),
  ('fatma.y',  'Team Comet'),
  ('jana.p',   'Team Delta'),
  ('georg.h',  'Team Delta'),
  ('ilias',    'Team Delta'),
  ('kai.l',    'Team Echo'),
  ('lea.b',    'Team Echo')
) as v(username, team)
join public.teams t on t.name = v.team;

-- ---------------------------------------------------------------------
-- Begriffe mit Erklärung
-- ---------------------------------------------------------------------
insert into public.terms (name, aliases, domain_id, created_at)
select v.name, v.aliases, d.id, v.created_at::timestamptz
from (values
  ('KUBA',             array['Kundenbetreuungsakte'],                 'Vertrieb',  '2026-09-02'),
  ('Freeze-Woche',     array['Code Freeze', 'Freeze'],                'IT',        '2026-09-05'),
  ('Go/No-Go',         array['GoNoGo', 'Go-No-Go-Meeting'],           'Produkt',   '2026-09-08'),
  ('Q-Gate',           array['Quality Gate', 'QG'],                   'Produkt',   '2026-09-10'),
  ('Hypercare',        array[]::text[],                               'IT',        '2026-09-15'),
  ('Kostenstelle',     array['KST'],                                  'Finanzen',  '2026-09-18'),
  ('Monatsabschluss',  array['MAB', 'Closing'],                       'Finanzen',  '2026-09-22'),
  ('Pipeline-Review',  array['Pipeline Review'],                      'Vertrieb',  '2026-09-25'),
  ('DoD',              array['Definition of Done'],                   'IT',        '2026-10-01'),
  ('Ticket-Ping-Pong', array['Ping-Pong'],                            'Allgemein', '2026-10-06'),
  ('Cross-Dock',       array['Cross-Docking'],                        'Logistik',  '2026-10-09'),
  ('Slot',             array['Rampenslot', 'Zeitfenster'],            'Logistik',  '2026-10-14'),
  ('Onboarding-Pate',  array['Buddy', 'Pate', 'Patin'],               'Personal',  '2026-10-20'),
  ('Projekt Phoenix',  array['Phoenix'],                              'Allgemein', '2026-10-27'),
  ('Jour fixe',        array['JF', 'Jour-fixe'],                      'Allgemein', '2026-11-03'),
  ('Lessons Learned',  array['LL'],                                   'Produkt',   '2026-11-10')
) as v(name, aliases, domain, created_at)
join public.domains d on d.name = v.domain;

-- ---------------------------------------------------------------------
-- Erklärungen (feste IDs, damit die Bewertungen darauf verweisen können)
-- author = null bedeutet: aus dem Wiki importiert, keine Punkte
-- ---------------------------------------------------------------------
insert into public.explanations (id, term_id, author_id, body, source, expert_confirmed, confirmed_by, created_at)
select v.id::uuid, t.id, u.id, v.body, v.source, v.confirmed, v.confirmed_by, v.created_at::timestamptz
from (values
  ('e0000000-0000-4000-8000-000000000001', 'KUBA', null,
   'Kundenbetreuungsakte: die zentrale Akte im CRM mit allen Verträgen, Ansprechpartnern und offenen Tickets eines Kunden. Wird vor jedem Kundentermin aktualisiert.',
   'Vertriebshandbuch, Kapitel 2', true, 'Fachbereich Vertrieb', '2026-09-02'),

  ('e0000000-0000-4000-8000-000000000002', 'Freeze-Woche', 'ben_m',
   'Die Woche vor einem großen Release. Neue Features werden nicht mehr in den Hauptzweig übernommen, nur noch Bugfixes mit Freigabe des Release-Managers.',
   'Release-Kalender im Wiki', true, 'Release-Management', '2026-09-05'),

  ('e0000000-0000-4000-8000-000000000003', 'Freeze-Woche', 'lea.b',
   'Eine Woche, in der man nichts ändern darf.',
   'Gespräch mit Kollegen', false, null, '2026-09-12'),

  ('e0000000-0000-4000-8000-000000000004', 'Go/No-Go', 'jana.p',
   'Kurzes Entscheidungsmeeting kurz vor einem Launch. Anhand einer Checkliste wird entschieden, ob wir live gehen (Go) oder verschieben (No-Go).',
   'Launch-Checkliste Produkt', false, null, '2026-09-08'),

  ('e0000000-0000-4000-8000-000000000005', 'Q-Gate', null,
   'Prüfpunkt zwischen zwei Projektphasen. Die nächste Phase startet erst, wenn alle Kriterien des Gates erfüllt und dokumentiert sind.',
   'Projekthandbuch v3', true, 'PMO', '2026-09-10'),

  ('e0000000-0000-4000-8000-000000000006', 'Q-Gate', 'georg.h',
   'Ein Q-Gate ist wie eine Ampel im Projekt: Erst wenn Budget, Termine und Qualität geprüft sind, schaltet das Lenkungsgremium auf Grün für die nächste Phase.',
   'Projekt-Kickoff Q3', false, null, '2026-09-19'),

  ('e0000000-0000-4000-8000-000000000007', 'Hypercare', 'emil.r',
   'Phase mit erhöhter Betreuung direkt nach einem Go-live, meist zwei bis vier Wochen. Das Projektteam bleibt erreichbar und behebt Fehler mit Vorrang.',
   'Betriebshandbuch IT', false, null, '2026-09-15'),

  ('e0000000-0000-4000-8000-000000000008', 'Kostenstelle', 'carla.s',
   'Nummer, unter der die Kosten einer Abteilung gebucht werden. Sie gehört auf jede Bestellung und jede Reisekostenabrechnung. Die eigene Kostenstelle kennt die Teamleitung.',
   'Controlling-Richtlinie 2026', true, 'Controlling', '2026-09-18'),

  ('e0000000-0000-4000-8000-000000000009', 'Monatsabschluss', 'fatma.y',
   'Die ersten fünf Arbeitstage eines Monats, in denen die Buchhaltung den Vormonat abschließt. In dieser Zeit bitte keine Rechnungen mehr für den Vormonat einreichen.',
   'Finanzkalender', false, null, '2026-09-22'),

  ('e0000000-0000-4000-8000-000000000010', 'Pipeline-Review', 'anna.k',
   'Wöchentliches Meeting am Montag, in dem der Vertrieb alle offenen Verkaufschancen im CRM durchgeht und die Abschlusswahrscheinlichkeit aktualisiert.',
   'Team-Meeting Vertrieb', false, null, '2026-09-25'),

  ('e0000000-0000-4000-8000-000000000011', 'DoD', null,
   'Definition of Done: gemeinsame Checkliste, wann eine Aufgabe als fertig gilt, zum Beispiel Code reviewt, getestet, dokumentiert und ausgerollt.',
   'Wiki: Team-Regeln Entwicklung', false, null, '2026-10-01'),

  ('e0000000-0000-4000-8000-000000000012', 'Ticket-Ping-Pong', 'deniz',
   'Wenn ein Ticket mehrmals zwischen Teams hin- und hergeschoben wird, weil sich niemand zuständig fühlt. Sollte im Daily angesprochen und einem Team fest zugewiesen werden.',
   'Retro Team Bolt', false, null, '2026-10-06'),

  ('e0000000-0000-4000-8000-000000000013', 'Cross-Dock', 'kai.l',
   'Ware wird im Lager nicht eingelagert, sondern direkt vom Eingangstor auf das Ausgangstor umgeschlagen, meist innerhalb von 24 Stunden.',
   'Prozessbeschreibung Lager Nord', true, 'Standortleitung Lager', '2026-10-09'),

  ('e0000000-0000-4000-8000-000000000014', 'Slot', 'lea.b',
   'Gebuchtes Zeitfenster, in dem ein Lkw an einer Rampe be- oder entladen wird. Ohne gebuchten Slot wird der Lkw abgewiesen.',
   'Rampenplanung', false, null, '2026-10-14'),

  ('e0000000-0000-4000-8000-000000000015', 'Onboarding-Pate', 'hannah.w',
   'Erfahrene Kollegin oder erfahrener Kollege, der neuen Mitarbeitenden in den ersten drei Monaten bei Fragen hilft. Die Teamleitung benennt die Person vor dem ersten Arbeitstag.',
   'Onboarding-Leitfaden HR', false, null, '2026-10-20'),

  ('e0000000-0000-4000-8000-000000000016', 'Projekt Phoenix', 'ilias',
   'Interner Name für die Ablösung des alten ERP-Systems, geplant bis Ende 2027. „Kommt mit Phoenix“ heißt: wird erst nach der Umstellung umgesetzt.',
   'Townhall Oktober 2026', false, null, '2026-10-27'),

  ('e0000000-0000-4000-8000-000000000017', 'Projekt Phoenix', 'anna.k',
   'Ein großes Projekt zur Modernisierung der IT.',
   null, false, null, '2026-10-29'),

  ('e0000000-0000-4000-8000-000000000018', 'Jour fixe', null,
   'Regelmäßiger Termin an einem festen Wochentag zu einer festen Uhrzeit, meist zwischen Teamleitung und Mitarbeiterin oder Mitarbeiter.',
   'Wiki: Meeting-Kultur', false, null, '2026-11-03'),

  ('e0000000-0000-4000-8000-000000000019', 'Lessons Learned', 'georg.h',
   'Rückblick am Projektende: Was lief gut, was nicht, was nehmen wir mit? Die Ergebnisse landen im Wiki unter Projekte / Lessons Learned.',
   'Projekthandbuch v3', false, null, '2026-11-10')
) as v(id, term, author, body, source, confirmed, confirmed_by, created_at)
join public.terms t on t.name = v.term
left join public.users u on u.username = v.author;

-- ---------------------------------------------------------------------
-- Bewertungen (A=5 … E=1). Niemand bewertet die eigene Erklärung.
-- Ergebnis: Noten von A bis E sowie eine Erklärung ohne Bewertung (Jour fixe).
-- ---------------------------------------------------------------------
insert into public.ratings (explanation_id, user_id, score)
select ('e0000000-0000-4000-8000-0000000000' || v.e)::uuid, u.id,
       case v.grade when 'A' then 5 when 'B' then 4 when 'C' then 3 when 'D' then 2 else 1 end
from (values
  ('01', 'ben_m', 'A'), ('01', 'hannah.w', 'A'), ('01', 'mo.t', 'A'), ('01', 'ilias', 'B'),
  ('02', 'anna.k', 'A'), ('02', 'carla.s', 'B'), ('02', 'kai.l', 'A'), ('02', 'jana.p', 'A'),
  ('03', 'anna.k', 'D'), ('03', 'carla.s', 'C'), ('03', 'mo.t', 'D'),
  ('04', 'ben_m', 'B'), ('04', 'hannah.w', 'A'), ('04', 'kai.l', 'B'),
  ('05', 'emil.r', 'B'), ('05', 'fatma.y', 'B'), ('05', 'lea.b', 'C'),
  ('06', 'jana.p', 'A'), ('06', 'ilias', 'B'),
  ('07', 'anna.k', 'A'), ('07', 'georg.h', 'B'), ('07', 'mo.t', 'B'),
  ('08', 'mo.t', 'A'), ('08', 'deniz', 'A'), ('08', 'jana.p', 'B'), ('08', 'kai.l', 'A'), ('08', 'hannah.w', 'A'),
  ('09', 'anna.k', 'B'), ('09', 'ben_m', 'C'), ('09', 'ilias', 'B'),
  ('10', 'hannah.w', 'B'), ('10', 'carla.s', 'C'),
  ('11', 'anna.k', 'A'), ('11', 'fatma.y', 'A'), ('11', 'kai.l', 'B'),
  ('12', 'lea.b', 'B'), ('12', 'jana.p', 'C'), ('12', 'carla.s', 'B'),
  ('13', 'ben_m', 'A'), ('13', 'georg.h', 'B'),
  ('14', 'fatma.y', 'C'), ('14', 'mo.t', 'B'),
  ('15', 'deniz', 'A'), ('15', 'carla.s', 'A'), ('15', 'lea.b', 'B'),
  ('16', 'anna.k', 'B'), ('16', 'kai.l', 'A'), ('16', 'carla.s', 'B'), ('16', 'emil.r', 'A'),
  ('17', 'ben_m', 'E'), ('17', 'fatma.y', 'D'), ('17', 'jana.p', 'E'),
  ('19', 'hannah.w', 'C')
) as v(e, username, grade)
join public.users u on u.username = v.username;

-- ---------------------------------------------------------------------
-- Offene Begriffe (gemeldet, noch ohne Erklärung)
-- ---------------------------------------------------------------------
insert into public.terms (name, domain_id, created_by, created_at)
select v.name, d.id, u.id, v.created_at::timestamptz
from (values
  ('TOM',             'IT',       'mo.t',    '2026-11-18'),
  ('Blue Box',        'Logistik', 'mo.t',    '2026-11-20'),
  ('RfQ-Runde',       'Vertrieb', 'georg.h', '2026-11-24'),
  ('Kick-off light',  null,       'jana.p',  '2026-11-27'),
  ('Q4-Bonusfenster', 'Personal', 'deniz',   '2026-12-01')
) as v(name, domain, reporter, created_at)
left join public.domains d on d.name = v.domain
join public.users u on u.username = v.reporter;

insert into public.unknown_term_reports (term_id, user_id, domain_id)
select t.id, u.id, d.id
from (values
  ('TOM',             'mo.t',     'IT'),
  ('TOM',             'hannah.w', null),
  ('TOM',             'fatma.y',  'IT'),
  ('Blue Box',        'mo.t',     'Logistik'),
  ('Blue Box',        'ilias',    'Logistik'),
  ('RfQ-Runde',       'georg.h',  'Vertrieb'),
  ('Kick-off light',  'jana.p',   null),
  ('Q4-Bonusfenster', 'deniz',    'Personal'),
  ('Q4-Bonusfenster', 'emil.r',   'Personal')
) as v(term, username, domain)
join public.terms t on t.name = v.term
join public.users u on u.username = v.username
left join public.domains d on d.name = v.domain;

-- ---------------------------------------------------------------------
-- Anonyme Nachschlage-Statistik der letzten 14 Tage (für Kennzahlen)
-- ---------------------------------------------------------------------
insert into public.lookups (query, term_id, found, created_at)
select lower(t.name), t.id,
       exists (select 1 from public.explanations e where e.term_id = t.id),
       now() - (g.day || ' days')::interval - (g.n || ' hours')::interval
from public.terms t
cross join lateral (
  select d as day, n
  from generate_series(0, 13) d, generate_series(0, 2) n
  where (abs(hashtext(t.name || d || n)) % 4) = 0     -- verteilt die Abrufe pseudo-zufällig, aber reproduzierbar
) g;

commit;