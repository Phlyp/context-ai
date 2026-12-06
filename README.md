# context.ai – Chrome-Extension (MVP)

Erklärt markierte Begriffe aus der Firmensprache im Side Panel: Bewertungen A–E, eigene Erklärungen, Team-Punkte.
Anforderungen: [context.ai – Anforderungen MVP Chrome-Extension.md](context.ai%20–%20Anforderungen%20MVP%20Chrome-Extension.md)

## Einrichten

Voraussetzung: Node 18+, Supabase-Projekt mit ausgeführtem `schema.sql` und `mock_data.sql`.

```bash
npm install
# .env ausfüllen (Supabase → Project Settings → API), Vorlage: .env.example
npm run build          # Ergebnis in dist/
```

In Chrome: `chrome://extensions` → Entwicklermodus an → **Entpackte Erweiterung laden** → Ordner `dist/` wählen.
Nach jeder Code- oder `.env`-Änderung: `npm run build` (oder `npm run watch`) und die Extension in `chrome://extensions` neu laden.

| Variable | Wert |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://<projekt-ref>.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | anon / public key |

Der anon-Key landet beim Build im Code der Extension. Das ist gewollt: Er darf nur Views lesen und RPCs aufrufen (siehe `schema.sql`).
Bei einer eigenen Supabase-Domain muss diese in `public/manifest.json` unter `host_permissions` ergänzt werden.

## Benutzen

| Was | Wie |
| --- | --- |
| Begriff nachschlagen | Text markieren → Rechtsklick → „Mit context.ai erklären“ oder `Alt+Shift+E` |
| Manuell suchen | Suchfeld oben im Side Panel (Vorschläge ab 2 Zeichen) |
| Glossar, Leaderboard, offene Begriffe | Klick aufs Extension-Symbol oder Buch-Icon im Side Panel |
| Abmelden, Team wechseln | Zahnrad im Side Panel oder auf der Homepage |
| Hotkey ändern | `chrome://extensions/shortcuts` |

Zum Testen mit Mock-Daten: mit einem bestehenden Usernamen anmelden (z. B. `anna.k`) oder einen neuen anlegen.
Begriffe zum Ausprobieren: `KST` (Synonym), `Hypercare`, `Kostenstelle`, ein offener Begriff von der Seite „Offene Begriffe“, ein allgemeines Wort wie `Server` (Wörterbuch-Fallback).

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `public/manifest.json` | Manifest V3: Side Panel, Kontextmenü, Hotkey, Rechte |
| `src/background.ts` | Service Worker: Kontextmenü, Hotkey, Extension-Symbol → Homepage |
| `src/sidepanel/` | Side Panel: Suche, Ergebnis-Ansichten |
| `src/home/` | Homepage: Glossar, Leaderboard, offene Begriffe |
| `src/components/` | Gemeinsame UI: Login, Begriff/Erklärungen, Formular, Wörterbuch, Einstellungen |
| `src/lib/api.ts` | Alle Supabase-Aufrufe (Views lesen, RPCs schreiben) |
| `src/lib/dictionary.ts` | Free Dictionary API (Fallback, US-27) |
| `src/lib/points.tsx` | Punktestand und „+X P“-Animation |

Ablauf beim Nachschlagen: Kontextmenü oder Hotkey → `background.ts` öffnet das Side Panel und legt den Text in `chrome.storage.session` → Side Panel ruft `search_term` auf → `explanation_scores` → ohne Erklärung: Wörterbuch → Frage „Kennst du ihn?“.

Punkte vergeben nur die DB-Trigger. Die Extension lädt nach jeder Aktion `my_points` neu und zeigt die Differenz als Animation.

## Bekannte Grenzen

- Keine echte Anmeldung: Wer einen Usernamen kennt, kann darunter handeln (siehe Anforderungen, Risiken).
- Auf `chrome://`-Seiten, im Chrome Web Store und teils im PDF-Viewer funktioniert das Nachschlagen nicht.
- Beim Wörterbuch-Fallback geht der Begriff an freedictionaryapi.com.
