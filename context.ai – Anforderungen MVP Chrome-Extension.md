# context.ai – Anforderungen MVP Chrome-Extension

## Ziel und Umfang

Der MVP ist eine Chrome-Extension, die einen markierten Begriff auf jeder Webseite in einem Side Panel erklärt, Bewertungen und neue Erklärungen sammelt und Beteiligung mit Team-Punkten belohnt. Begriffe und Erklärungen kommen zunächst als Mock-Daten aus einer Supabase-Datenbank, die die Extension über die Supabase-API abfragt. Findet sie dort nichts, fragt sie als Fallback eine externe Wörterbuch-API ab und zeigt die allgemeine Bedeutung an.

Grundlage sind der User Flow und das Storyboard aus Board 7 (Whiteboard). Inspirationen aus Board 6 (Lightning Demos) fließen ein, soweit sie im Flow vorkommen: Gamification und die Bewertung nach dem Vorbild des Nutri-Scores.

**Im MVP enthalten**

- Anmeldung nur mit Username und Team, ohne Passwort
- Begriff markieren und über Kontextmenü oder Hotkey nachschlagen, auf allen Webseiten
- Erklärungen im Side Panel mit Note A–E, Domäne, Quelle und Datum, ersatzweise die allgemeine Bedeutung aus einem Wörterbuch
- Unbekannte Begriffe melden (mit Domäne) oder selbst erklären
- Erklärungen bewerten und bessere Erklärungen ergänzen
- Punkte für Beteiligung, die dem Team gutgeschrieben werden
- Homepage mit Glossar und Team-Leaderboard

**Bewusst nicht im MVP**

- Willkommens-Mail mit Install-Link
- Lizenzverwaltung pro Nutzer, Abrechnung, mehrere Firmen (Mandanten)
- Echte Authentifizierung (Passwort, SSO)
- Freigabe-Workflow für Fachexpert:innen in der Oberfläche
- Simplified Technical English, X-Ray für Meetings, persönliche Lernkarten

## Rollen und Begriffe

Im MVP gibt es nur eine Rolle, den Nutzer. Fachexpert:innen gibt es nur als Kennzeichen in den Daten („bestätigt“), noch nicht als eigene Oberfläche.

| Begriff | Bedeutung im MVP |
| --- | --- |
| Nutzer | Person mit einem Username und genau einem Team. Kein Passwort. |
| Team | Gruppe von Nutzern. Sammelt die Punkte seiner Mitglieder und erscheint im Leaderboard. |
| Domäne | Fachbereich, zu dem ein Begriff gehört (z. B. Vertrieb, IT, Finanzen). Steuert später, wer den Begriff erklären soll. |
| Begriff | Ein Wort oder eine Abkürzung aus der Firmensprache, optional mit Synonymen. Ohne Erklärung gilt er als offen. |
| Erklärung | Text zu einem Begriff mit Autor, Quelle, Datum und dem Kennzeichen „von Fachexpert:in bestätigt“. Ein Begriff kann mehrere Erklärungen haben. |
| Bewertung | Stimme eines Nutzers zu einer Erklärung auf der Skala A (sehr gut) bis E (unbrauchbar). |
| Note | Durchschnitt aller Bewertungen einer Erklärung, als Buchstabe A–E angezeigt. |
| Meldung | Hinweis eines Nutzers, dass er einen Begriff nicht kennt und keine Erklärung gefunden hat. |

## Priorisierung

15 Stories sind Muss für den MVP, 5 sind Soll (MVP, wenn Zeit bleibt), der Rest folgt später. Muss bedeutet: Ohne die Story funktioniert der User Flow aus Board 7 nicht.

| ID | Story | Epic | Priorität |
| --- | --- | --- | --- |
| US-01 | Mit Username anmelden | Anmeldung | Muss |
| US-02 | Team wählen | Anmeldung | Muss |
| US-03 | Username oder Team wechseln | Anmeldung | Soll |
| US-04 | Begriff über Kontextmenü nachschlagen | Nachschlagen | Muss |
| US-05 | Begriff per Hotkey nachschlagen | Nachschlagen | Muss |
| US-06 | Erklärungen im Side Panel sehen | Nachschlagen | Muss |
| US-07 | Im Side Panel manuell suchen | Nachschlagen | Soll |
| US-08 | Begriff über Abkürzung oder Synonym finden | Nachschlagen | Soll |
| US-27 | Allgemeine Bedeutung aus dem Wörterbuch zeigen | Nachschlagen | Muss |
| US-09 | Gefragt werden, ob ich einen fehlenden Begriff kenne | Unbekannte Begriffe | Muss |
| US-10 | Unbekannten Begriff mit Domäne melden | Unbekannte Begriffe | Muss |
| US-11 | Fehlenden Begriff selbst erklären | Unbekannte Begriffe | Muss |
| US-12 | Erklärung mit A–E bewerten | Feedback | Muss |
| US-13 | Note als Durchschnitt sehen | Feedback | Muss |
| US-14 | Bessere Erklärung ergänzen | Feedback | Muss |
| US-15 | Punkte für Beteiligung erhalten | Punkte | Muss |
| US-16 | Eigenen Punktestand und Teamstand sehen | Punkte | Soll |
| US-17 | Glossar durchsuchen und nach Domäne filtern | Homepage | Muss |
| US-18 | Team-Leaderboard sehen | Homepage | Muss |
| US-19 | Offene Begriffe meiner Domäne sehen und erklären | Homepage | Soll |
| US-20 | Willkommens-Mail mit Install-Link | Onboarding | Später |
| US-21 | Lizenzen und echte Anmeldung (SSO) | Betrieb | Später |
| US-22 | Erklärungen als Fachexpert:in bestätigen | Qualität | Später |
| US-23 | Fachexpert:innen über neue offene Begriffe benachrichtigen | Qualität | Später |
| US-24 | Bevorzugten Begriff vorschlagen (Simplified Technical English) | Qualität | Später |
| US-25 | Bekannte Begriffe auf der Seite automatisch hervorheben | Nachschlagen | Später |
| US-26 | X-Ray für Meetings, persönliche Lernkarten | Erweiterung | Später |

## User Stories und Akzeptanzkriterien

Die Stories sind nach Epics gruppiert und folgen dem User Flow aus Board 7. Stories mit Priorität „Später“ stehen nur in der Priorisierung.

### Epic 1: Anmeldung

**US-01 · Mit Username anmelden · Muss**

Als neuer Mitarbeiter möchte ich mich nur mit einem Username anmelden, damit ich die Extension ohne Einrichtung sofort nutzen kann.

- Beim ersten Öffnen des Side Panels erscheint ein Feld für den Username, sonst nichts (kein Passwort).
- Username: 3–30 Zeichen, Buchstaben, Ziffern, Punkt, Bindestrich, Unterstrich.
- Existiert der Username, wird der Nutzer damit angemeldet. Existiert er nicht, wird er angelegt.
- Username und User-ID bleiben in `chrome.storage.local` gespeichert. Beim nächsten Öffnen ist der Nutzer direkt angemeldet.

**US-02 · Team wählen · Muss**

Als Nutzer möchte ich meinem Team beitreten, damit meine Punkte meinem Team zugutekommen.

- Bei einem neuen Username folgt direkt die Auswahl des Teams aus einer Liste (Daten aus der Tabelle `teams`).
- Ohne Team ist die Anmeldung nicht abgeschlossen.
- Ein Nutzer gehört zu genau einem Team.

**US-03 · Username oder Team wechseln · Soll**

Als Nutzer möchte ich mich abmelden oder mein Team wechseln, damit ich ein geteiltes Gerät oder einen Abteilungswechsel abbilden kann.

- In den Einstellungen gibt es „Abmelden“ und „Team wechseln“.
- Bereits gesammelte Punkte bleiben beim bisherigen Team.

### Epic 2: Nachschlagen

**US-04 · Begriff über Kontextmenü nachschlagen · Muss**

Als neue Mitarbeiterin möchte ich einen markierten Begriff per Rechtsklick nachschlagen, damit ich meinen Arbeitsfluss nicht unterbreche.

- Auf jeder Webseite gibt es bei markiertem Text den Kontextmenü-Eintrag „Mit context.ai erklären“.
- Ein Klick öffnet das Side Panel und startet die Suche mit dem markierten Text.
- Der Text wird vor der Suche getrimmt und auf 60 Zeichen begrenzt. Groß- und Kleinschreibung spielt keine Rolle.
- Ausnahme: Seiten, auf denen Chrome keine Extensions erlaubt (z. B. `chrome://`, Chrome Web Store). Dort erscheint der Eintrag nicht.

**US-05 · Begriff per Hotkey nachschlagen · Muss**

Als Nutzer möchte ich einen markierten Begriff per Tastenkürzel nachschlagen, damit es noch schneller geht.

- Standard-Kürzel: `Alt+Shift+E` (in `chrome://extensions/shortcuts` änderbar).
- Verhalten wie US-04.
- Ist nichts markiert, öffnet sich das Side Panel mit leerem Suchfeld.

**US-06 · Erklärungen im Side Panel sehen · Muss**

Als Nutzer möchte ich die Erklärungen zu einem Begriff sehen, damit ich ihn in Sekunden verstehe.

- Das Side Panel zeigt den Begriff, seine Domäne und alle Erklärungen.
- Jede Erklärung zeigt: Text, Note A–E mit Anzahl der Stimmen, Quelle, Datum und ggf. das Kennzeichen „Bestätigt von Fachexpert:in“.
- Reihenfolge: bestätigte zuerst, dann nach Durchschnitt absteigend, dann nach Anzahl der Stimmen. Schlecht bewertete Erklärungen werden nicht ausgeblendet, sie stehen nur weiter unten.
- Ergebnis erscheint in unter 1 Sekunde nach dem Klick (bei normaler Verbindung).
- Das Nachschlagen wird keinem Nutzer zugeordnet gespeichert (siehe Datenschutz).

**US-07 · Im Side Panel manuell suchen · Soll**

Als Nutzer möchte ich einen Begriff eintippen, damit ich auch Wörter aus Meetings oder Gesprächen nachschlagen kann.

- Oben im Side Panel steht ein Suchfeld.
- Ab 2 Zeichen erscheinen Vorschläge aus dem Glossar.

**US-08 · Begriff über Abkürzung oder Synonym finden · Soll**

Als Nutzer möchte ich einen Begriff auch über eine Abkürzung oder ein Synonym finden, damit Schreibvarianten nicht zu „nicht gefunden“ führen.

- Ein Begriff kann mehrere Synonyme haben (Spalte `aliases`).
- Die Suche prüft Name und Synonyme ohne Rücksicht auf Groß- und Kleinschreibung.

**US-27 · Allgemeine Bedeutung aus dem Wörterbuch zeigen · Muss**

Als Nutzer möchte ich bei einem Begriff, den es intern nicht gibt, wenigstens die allgemeine Bedeutung sehen, damit ich nicht ganz ohne Erklärung dastehe.

- Reihenfolge: zuerst die interne Suche (`search_term`). Nur wenn es dort keinen Begriff mit Erklärung gibt, fragt die Extension die Wörterbuch-API ab.
- Ein Treffer steht deutlich getrennt von firmeninternen Erklärungen, mit dem Hinweis „Im Wörterbuch gefunden – allgemeine Bedeutung, bei uns kann der Begriff etwas anderes bedeuten“ sowie Name und Link der Quelle.
- Wörterbuch-Treffer bekommen keine Note A–E, bringen keine Punkte und werden nicht ins Glossar übernommen.
- Unter dem Treffer folgt die Frage aus US-09 als „Kennst du die Bedeutung bei uns?“. So entsteht trotzdem eine firmeninterne Erklärung.
- An die API geht nur der markierte Begriff: keine URL, kein umgebender Text, kein Username.
- Antwortet die API nicht innerhalb von 2 Sekunden oder mit einem Fehler, erscheint direkt die Frage aus US-09.

Umsetzung mit der [Free Dictionary API](https://freedictionaryapi.com):

- Ein Aufruf: `GET https://freedictionaryapi.com/api/v1/entries/all/{Begriff}?translations=false`. Kein API-Key nötig.
- Aus der Antwort zählen nur Einträge auf Deutsch (`de`), ersatzweise Englisch (`en`). Einträge in anderen Sprachen werden ignoriert. Kein deutscher oder englischer Eintrag, leere `entries` oder ein Fehlerstatus gelten als „nicht gefunden“.
- Angezeigt werden Wortart und die ersten 3 Bedeutungen (`senses[].definition`).
- Die Definitionen sind auch bei deutschen Wörtern englisch, weil die Daten aus dem englischen Wiktionary stammen (Beispiel: „Kostenstelle“ → „cost center“). Das Panel kennzeichnet sie als „Englische Definition aus Wiktionary“.
- Pflicht wegen der Lizenz CC BY-SA 4.0: Quelle mit Link (`source.url`) und Lizenzname unter dem Treffer anzeigen.

### Epic 3: Unbekannte Begriffe

**US-09 · Gefragt werden, ob ich einen fehlenden Begriff kenne · Muss**

Als Nutzer möchte ich bei einem fehlenden Begriff gefragt werden, ob ich ihn kenne, damit das Glossar wächst.

- Gibt es intern keinen Treffer oder keine Erklärung und auch im Wörterbuch nichts (US-27), zeigt das Side Panel: „Diesen Begriff kennen wir noch nicht. Kennst du ihn?“ mit den Optionen „Ja, ich erkläre ihn“ und „Nein, ich kenne ihn auch nicht“.
- „Ja“ führt zu US-11, „Nein“ zu US-10.

**US-10 · Unbekannten Begriff mit Domäne melden · Muss**

Als Nutzer möchte ich einen unbekannten Begriff melden und einer Domäne zuordnen, damit die richtigen Leute ihn später erklären.

- Nach „Nein“ fragt das Panel: „Zu welchem Bereich gehört der Begriff vermutlich?“ mit einer Liste der Domänen und der Option „Weiß ich nicht“.
- Gibt es den Begriff noch nicht, wird er mit Status „offen“ angelegt.
- Jede Meldung wird gespeichert. Ein Nutzer kann denselben Begriff nur einmal melden. Die Anzahl der Meldungen zeigt, wie dringend der Begriff ist.
- Bestätigung im Panel: „Danke! Wir sammeln den Begriff für den Bereich …“ plus Punkte (US-15).
- Wer gemeldet hat, wird nirgends angezeigt.

**US-11 · Fehlenden Begriff selbst erklären · Muss**

Als erfahrener Mitarbeiter möchte ich einen fehlenden Begriff selbst erklären, damit Neue ihn beim nächsten Mal finden.

- Formular mit: Erklärung (Pflicht, 20–1000 Zeichen), Domäne (Pflicht), Quelle (optional, z. B. Link oder „Team-Meeting“), Synonyme (optional).
- Nach dem Speichern erscheint die Erklärung sofort im Side Panel, noch ohne Note.
- Ein Nutzer kann pro Begriff höchstens eine Erklärung schreiben.

### Epic 4: Feedback

**US-12 · Erklärung mit A–E bewerten · Muss**

Als Nutzer möchte ich eine Erklärung bewerten, damit gute Erklärungen oben stehen und schlechte auffallen.

- Unter jeder Erklärung stehen fünf Buttons A, B, C, D, E (A = sehr hilfreich, E = falsch oder unbrauchbar), farbig wie beim Nutri-Score.
- Pro Nutzer und Erklärung zählt genau eine Stimme. Ein erneuter Klick ändert die Stimme, statt eine neue anzulegen.
- Die eigene Erklärung kann man nicht bewerten.
- Die eigene Stimme bleibt im Panel sichtbar markiert.

**US-13 · Note als Durchschnitt sehen · Muss**

Als Nutzer möchte ich die Note einer Erklärung sehen, damit ich einschätzen kann, wie verlässlich sie ist.

- Die Note ist der Durchschnitt aller Stimmen (Berechnung im Abschnitt „Bewertung A–E“).
- Neben der Note steht die Anzahl der Stimmen, z. B. „B · 7 Stimmen“.
- Ohne Stimmen steht dort „Noch nicht bewertet“.
- Nach einer eigenen Stimme aktualisiert sich die Note sofort.

**US-14 · Bessere Erklärung ergänzen · Muss**

Als Nutzer möchte ich zu einem vorhandenen Begriff eine eigene, bessere Erklärung schreiben, damit falsche oder unklare Erklärungen nicht die einzigen bleiben.

- Unter den Erklärungen steht „Bessere Erklärung vorschlagen“.
- Formular und Regeln wie US-11, die Domäne ist schon vorausgefüllt.
- Die neue Erklärung steht neben den anderen und setzt sich über die Bewertungen durch. Bestehende Erklärungen werden nicht überschrieben.

### Epic 5: Punkte

**US-15 · Punkte für Beteiligung erhalten · Muss**

Als Nutzer möchte ich für meine Beiträge Punkte bekommen, damit sich Mitmachen lohnt und mein Team im Leaderboard steigt.

- Punkte gibt es für die Aktionen im Abschnitt „Punktesystem“, nicht fürs bloße Nachschlagen.
- Nach jeder Aktion zeigt das Panel kurz eine Animation „+X P“.
- Die Punkte werden in der Datenbank vergeben (Trigger), nicht in der Extension. So kann die Extension keine falschen Punkte schicken.

**US-16 · Eigenen Punktestand und Teamstand sehen · Soll**

Als Nutzer möchte ich meinen Punktestand und den Platz meines Teams sehen, damit ich meinen Beitrag einordnen kann.

- Im Kopf des Side Panels steht: eigene Punkte, Teamname und Platz des Teams.
- Die eigenen Punkte sieht nur der Nutzer selbst.

### Epic 6: Homepage

Die Homepage ist eine Seite innerhalb der Extension, erreichbar über einen Link im Side Panel und über das Extension-Symbol.

**US-17 · Glossar durchsuchen und nach Domäne filtern · Muss**

Als Nutzer möchte ich alle erklärten Begriffe an einem Ort sehen, damit ich nicht in verstreuten Notizen suchen muss.

- Liste aller Begriffe mit mindestens einer Erklärung, alphabetisch.
- Pro Begriff: Name, Domäne, beste Erklärung (gekürzt) mit Note.
- Suchfeld (Name und Synonyme) und Filter nach Domäne.
- Klick auf einen Begriff zeigt alle Erklärungen mit Bewerten und Ergänzen wie im Side Panel.

**US-18 · Team-Leaderboard sehen · Muss**

Als Nutzer möchte ich sehen, welche Teams am meisten beitragen, damit Beteiligung sichtbar wird, ohne einzelne Personen bloßzustellen.

- Podest mit Platz 1 bis 3, darunter alle weiteren Teams.
- Pro Team: Name, Punkte gesamt, Anzahl Mitglieder.
- Es werden keine Namen oder Usernames einzelner Personen angezeigt, auch nicht in Tooltips.
- Sortierung nach Punkten gesamt.

**US-19 · Offene Begriffe meiner Domäne sehen und erklären · Soll**

Als erfahrene Mitarbeiterin möchte ich offene Begriffe aus meinem Bereich sehen, damit ich gezielt die Lücken füllen kann.

- Liste der offenen Begriffe mit Domäne und Anzahl der Meldungen, die meistgemeldeten zuerst.
- Filter nach Domäne.
- Klick öffnet das Formular aus US-11.

## Punktesystem

Das meiste Gewicht hat eine neue Erklärung mit 100 Punkten. Das passt zum „+100 P!“ aus dem Storyboard. Bewertungen und Meldungen bringen weniger, damit sich massenhaftes Klicken nicht lohnt. Die Werte sind ein Vorschlag für den MVP.

| Aktion | Punkte | Grenze gegen Missbrauch |
| --- | --- | --- |
| Erklärung schreiben (neu oder besser, US-11, US-14) | 100 | Höchstens eine Erklärung pro Nutzer und Begriff, mindestens 20 Zeichen |
| Unbekannten Begriff melden (US-10) | 20 | Einmal pro Nutzer und Begriff |
| Erklärung bewerten (US-12) | 10 | Nur die erste Stimme pro Erklärung, Ändern bringt nichts, eigene Erklärung nicht bewertbar |
| Eigene Erklärung bekommt A oder B | 5 an den Autor | Pro Stimme einmal, nur bei neuer Stimme |

Die Punkte eines Teams sind die Summe der Punkte seiner Mitglieder. Jede Vergabe steht als Eintrag in der Tabelle `point_events`. So lässt sich jede Zahl nachvollziehen und das Punktesystem später ändern.

## Bewertung A–E

Die Note einer Erklärung ist der Durchschnitt aller Stimmen, gerundet auf den nächsten Buchstaben. Jede Stimme wird als Zahl gespeichert: A = 5, B = 4, C = 3, D = 2, E = 1.

```latex
\text{Durchschnitt} = \frac{\text{Summe aller Stimmen}}{\text{Anzahl der Stimmen}}
```

| Durchschnitt | Note |
| --- | --- |
| ab 4,5 | A |
| 3,5 bis unter 4,5 | B |
| 2,5 bis unter 3,5 | C |
| 1,5 bis unter 2,5 | D |
| unter 1,5 | E |

Beispiel: Stimmen A, A, B, C ergeben (5 + 5 + 4 + 3) / 4 = 4,25, also Note B. Die Datenbank-View `explanation_scores` rechnet Durchschnitt, Anzahl und Buchstaben aus, die Extension zeigt nur an.

## Datenmodell und Supabase

Die Datenbank besteht aus 9 Tabellen, 4 Views und 8 RPC-Funktionen. Die Extension liest über die Views und schreibt nur über RPC-Funktionen. Punkte vergeben ausschließlich Trigger in der Datenbank. Die Skripte `01_schema.sql` (Tabellen, Funktionen, Rechte) und `02_mock_data.sql` (Mock-Daten) werden nacheinander im Supabase SQL Editor ausgeführt. Das Schema-Skript ist wiederholbar und löscht dabei alle context.ai-Daten.

**Tabellen**

| Tabelle | Inhalt | Wichtige Regeln |
| --- | --- | --- |
| `teams` | Teams für das Leaderboard | Name eindeutig |
| `domains` | Fachbereiche | Name eindeutig |
| `users` | Username und Team | Username eindeutig (ohne Groß-/Kleinschreibung), 3–30 Zeichen |
| `terms` | Begriffe mit Synonymen (`aliases`) und Domäne | Name eindeutig (ohne Groß-/Kleinschreibung), max. 60 Zeichen |
| `explanations` | Erklärungen mit Quelle, Datum, Kennzeichen „bestätigt“ | 20–1000 Zeichen, max. eine pro Nutzer und Begriff |
| `ratings` | Stimmen 1–5 (A–E) | Eine pro Nutzer und Erklärung, nicht für die eigene Erklärung |
| `unknown_term_reports` | Meldungen unbekannter Begriffe mit vermuteter Domäne | Eine pro Nutzer und Begriff |
| `point_events` | Jede Punktevergabe mit Team zum Zeitpunkt der Vergabe | Nur per Trigger beschreibbar |
| `lookups` | Anonyme Statistik der Suchen | Kein Bezug zum Nutzer |

**Views zum Lesen**

| View | Wofür | Story |
| --- | --- | --- |
| `explanation_scores` | Alle Erklärungen mit Durchschnitt, Anzahl Stimmen und Note, ohne Autor | US-06, US-13 |
| `glossary` | Ein Eintrag pro erklärtem Begriff mit der besten Erklärung | US-17 |
| `open_terms` | Begriffe ohne Erklärung mit Anzahl der Meldungen | US-19 |
| `team_leaderboard` | Punkte, Mitglieder und Platz pro Team | US-18 |

**RPC-Funktionen zum Schreiben**

| Funktion | Wofür | Story |
| --- | --- | --- |
| `login_user(p_username, p_team_id?)` | Anmelden oder anlegen. Ohne Team bei neuem Namen: Fehler `TEAM_REQUIRED` | US-01, US-02 |
| `change_team(p_user_id, p_team_id)` | Team wechseln | US-03 |
| `search_term(p_query)` | Begriff über Name oder Synonym finden, Suche anonym zählen | US-04 bis US-08 |
| `report_unknown_term(p_user_id, p_term, p_domain_id?)` | Unbekannten Begriff melden | US-10 |
| `add_explanation(p_user_id, p_term, p_body, p_domain_id?, p_source?, p_aliases?)` | Erklärung schreiben, legt Begriff bei Bedarf an | US-11, US-14 |
| `rate_explanation(p_user_id, p_explanation_id, p_grade)` | Mit 'A' bis 'E' bewerten, gibt die neue Note zurück | US-12, US-13 |
| `my_votes(p_user_id, p_term_id)` | Eigene Stimme und „meine Erklärung“ pro Erklärung | US-12 |
| `my_points(p_user_id)` | Eigener Punktestand | US-16 |

Fehler kommen als Klartext-Code zurück, den die Extension in eine Meldung übersetzt: `TEAM_REQUIRED`, `INVALID_USERNAME`, `DOMAIN_REQUIRED`, `ALREADY_EXPLAINED`, `OWN_EXPLANATION`, `INVALID_GRADE`, `EMPTY_TERM`.

**Beispiel: Nachschlagen aus der Extension mit Wörterbuch-Fallback (supabase-js)**

```javascript
// 1. Intern suchen (US-04 bis US-08)
const { data: terms } = await supabase.rpc('search_term', { p_query: selectedText });
const term = terms?.[0];
let explanations = [];
if (term) {
  ({ data: explanations } = await supabase
    .from('explanation_scores')
    .select('*')
    .eq('term_id', term.id)
    .order('expert_confirmed', { ascending: false })
    .order('avg_score', { ascending: false, nullsFirst: false })
    .order('vote_count', { ascending: false }));
}
if (explanations.length) return showExplanations(term, explanations); // US-06

// 2. Fallback: Wörterbuch-API, nur der Begriff wird gesendet (US-27)
const dictEntry = await lookupDictionary(selectedText, { timeoutMs: 2000 }).catch(() => null);

// 3. Nach der firmeninternen Bedeutung fragen, mit oder ohne Wörterbuch-Treffer (US-09)
showUnknownTerm(selectedText, dictEntry);

// Free Dictionary API: Deutsch bevorzugt, sonst Englisch
async function lookupDictionary(word, { timeoutMs }) {
  const url = `https://freedictionaryapi.com/api/v1/entries/all/${encodeURIComponent(word)}?translations=false`;
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) return null;
  const data = await res.json();
  const entry = ['de', 'en']
    .map(code => data.entries?.find(e => e.language.code === code))
    .find(Boolean);
  if (!entry) return null;
  return {
    word: data.word,
    language: entry.language.code,
    partOfSpeech: entry.partOfSpeech,
    definitions: entry.senses.slice(0, 3).map(s => s.definition),
    sourceUrl: data.source.url,            // Pflicht: anzeigen (CC BY-SA 4.0)
    license: data.source.license.name,
  };
}
```

Für den Wörterbuch-Fallback ändert sich die Datenbank nicht. Die Extension ruft die API direkt auf und speichert die Treffer nicht.

**Mock-Daten:** ein fiktives Unternehmen mit 5 Teams, 7 Domänen, 13 Nutzern, 16 erklärten Begriffen mit 19 Erklärungen (5 davon von Fachexpert:innen bestätigt, 14 unbestätigt), 53 Bewertungen (Noten A bis E und eine Erklärung ohne Bewertung) sowie 5 offenen Begriffen mit 9 Meldungen und anonymen Suchen der letzten 14 Tage. Die Punkte im Leaderboard entstehen beim Einfügen automatisch über die Trigger.

## Nicht-funktionale Anforderungen, Risiken und Entscheidungen

Die wichtigsten Qualitätsziele kommen aus Board 3: schnell, im Arbeitsfluss, privat und ohne Einarbeitung nutzbar.

**Nicht-funktionale Anforderungen**

- **Technik:** Chrome-Extension mit Manifest V3. Side Panel über `chrome.sidePanel`, Kontextmenü über `chrome.contextMenus`, Hotkey über `chrome.commands`. Supabase-Zugriff mit `supabase-js` und dem anon-Key. Die Domains von Supabase und der Wörterbuch-API (https://freedictionaryapi.com/\*) stehen in den host\_permissions.
- **Geschwindigkeit:** Vom Klick bis zur angezeigten Erklärung unter 1 Sekunde, mit Wörterbuch-Fallback unter 3 Sekunden.
- **Datenschutz:** Was jemand nachschlägt, wird nie mit dem Nutzer verknüpft gespeichert. Autoren von Erklärungen und Meldende werden nicht angezeigt. Das Leaderboard zeigt nur Teams.
- **Bedienung:** Kein Tutorial nötig. Der Weg vom markierten Wort zur Erklärung hat höchstens 2 Klicks.
- **Vertrauen:** Jede Erklärung zeigt Note, Anzahl der Stimmen, Quelle und Datum. Bestätigte Erklärungen sind gekennzeichnet.
- **Sprache:** Oberfläche auf Deutsch.

**Risiken im MVP**

- **Keine echte Anmeldung:** Wer einen Username kennt, kann unter diesem Namen bewerten und Punkte sammeln. Für einen Prototyp mit Mock-Daten ist das vertretbar, für echte Firmendaten nicht (US-21).
- **anon-Key in der Extension:** Der Key ist im Code sichtbar. Die Rechte sind deshalb so gesetzt, dass er nur die freigegebenen Views lesen und die RPC-Funktionen aufrufen kann.
- **Views mit Owner-Rechten:** Der Supabase-Linter meldet die Views als „Security Definer View“. Das ist hier gewollt, weil die Tabellen dahinter für den anon-Key gesperrt sind.
- **Nicht alle Seiten:** Auf `chrome://`-Seiten, im Chrome Web Store und teils im PDF-Viewer erlaubt Chrome keine Extensions.
- **Begriffe gehen an einen externen Anbieter:** Board 5 verspricht, dass Daten intern bleiben. Beim Fallback landen interne Begriffe, etwa Projektnamen, bei der Free Dictionary API. Im MVP mit Mock-Daten ist das unkritisch. Vor dem Einsatz mit echten Daten müssen Anbieter und Datenschutz geprüft werden, oder der Fallback wird pro Firma abschaltbar.
- **Kostenloser Dienst ohne Zusage:** Die Free Dictionary API hat keinen Key und keine dokumentierten Limits oder Verfügbarkeit. Fällt sie aus, greift der Timeout aus US-27 und das Nachschlagen funktioniert intern weiter.

**Entscheidungen**

- **Wörterbuch:** Free Dictionary API (Daten aus Wiktionary, CC BY-SA 4.0), ohne API-Key. Details in US-27.
- **Leaderboard:** sortiert nur nach Punkten gesamt, ohne Gewichtung nach Teamgröße.
- **Note:** wird ab der ersten Stimme angezeigt, mit der Anzahl der Stimmen daneben.
- **Schlechte Erklärungen:** werden nicht ausgeblendet, sie stehen nur weiter unten.
- **Kennzeichen „bestätigt“:** wird im MVP nur direkt in der Datenbank gesetzt (`explanations.expert_confirmed`). Die Mock-Daten enthalten bestätigte und unbestätigte Erklärungen.
