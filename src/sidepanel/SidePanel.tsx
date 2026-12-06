import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchExplanation, fetchExplanations, searchTerm } from '../lib/api';
import { lookupDictionary } from '../lib/dictionary';
import { errorMessage } from '../lib/errors';
import { openHomepage, termFromExplanation } from '../lib/format';
import type { DictionaryEntry, ExplanationScore, Term, TermInfo, User } from '../lib/types';
import { normalizeQuery } from '../lib/validation';
import { BookIcon, GearIcon } from '../components/Icons';
import { Settings } from '../components/Settings';
import { TermView } from '../components/TermView';
import { UnknownTerm } from '../components/UnknownTerm';
import { UserStats } from '../components/UserStats';
import { SearchBox } from './SearchBox';

type View =
  | { kind: 'empty' }
  | { kind: 'loading'; query: string }
  | { kind: 'term'; query: string; term: TermInfo; explanations: ExplanationScore[]; highlightId?: string }
  | { kind: 'unknown'; query: string; existingTerm: Term | null; dictionary: DictionaryEntry | null }
  | { kind: 'error'; query: string; message: string };

interface PendingQuery {
  text: string;
  at: number;
}

/** Ältere Anfragen (z. B. Panel war zu) werden ignoriert. */
const PENDING_MAX_AGE_MS = 5 * 60 * 1000;

// Erst intern suchen, nur ohne Erklärung das Wörterbuch fragen (US-27).
async function resolve(query: string): Promise<View> {
  const term = await searchTerm(query);
  if (term) {
    const explanations = await fetchExplanations(term.id);
    if (explanations.length) {
      return { kind: 'term', query, term: termFromExplanation(explanations[0]), explanations };
    }
  }
  const dictionary = await lookupDictionary(query, 2000);
  return { kind: 'unknown', query, existingTerm: term, dictionary };
}

export function SidePanel({ user }: { user: User }) {
  const [view, setView] = useState<View>({ kind: 'empty' });
  const [input, setInput] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [shortcut, setShortcut] = useState('Alt+Shift+E');
  const requestId = useRef(0);
  const searchRef = useRef<HTMLInputElement>(null);

  const lookup = useCallback(async (raw: string) => {
    const query = normalizeQuery(raw);
    const id = ++requestId.current;
    setInput(query);
    setShowSettings(false);
    if (!query) {
      setView({ kind: 'empty' });
      searchRef.current?.focus();
      return;
    }
    setView({ kind: 'loading', query });
    try {
      const next = await resolve(query);
      if (id === requestId.current) setView(next);
    } catch (err) {
      if (id === requestId.current) setView({ kind: 'error', query, message: errorMessage(err) });
    }
  }, []);

  /** Nach dem Erklären eines neuen Begriffs direkt dessen Erklärungen zeigen (US-11). */
  const showExplained = useCallback(async (explanationId: string) => {
    const id = ++requestId.current;
    try {
      const explanation = await fetchExplanation(explanationId);
      const explanations = await fetchExplanations(explanation.term_id);
      if (id === requestId.current) {
        setView({
          kind: 'term',
          query: explanation.term_name,
          term: termFromExplanation(explanation),
          explanations,
          highlightId: explanationId,
        });
      }
    } catch (err) {
      if (id === requestId.current) setView({ kind: 'error', query: input, message: errorMessage(err) });
    }
  }, [input]);

  // Markierter Text aus Kontextmenü oder Hotkey (background.ts) kommt über chrome.storage.session.
  const lookupRef = useRef(lookup);
  lookupRef.current = lookup;
  useEffect(() => {
    const consume = (pending: PendingQuery | undefined) => {
      if (!pending || Date.now() - pending.at > PENDING_MAX_AGE_MS) return;
      void chrome.storage.session.remove('pendingQuery');
      void lookupRef.current(pending.text);
    };
    chrome.storage.session.get('pendingQuery').then((r) => consume(r.pendingQuery as PendingQuery | undefined));
    const onChange = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'session' && changes.pendingQuery?.newValue) consume(changes.pendingQuery.newValue as PendingQuery);
    };
    chrome.storage.onChanged.addListener(onChange);
    return () => chrome.storage.onChanged.removeListener(onChange);
  }, []);

  useEffect(() => {
    chrome.commands.getAll().then((commands) => {
      const key = commands.find((c) => c.name === 'explain-selection')?.shortcut;
      if (key !== undefined) setShortcut(key);
    });
  }, []);

  return (
    <div className="panel">
      <header className="app-header">
        <div className="app-header-row">
          <span className="brand">
            <span className="logo logo-small">c</span>context.ai
          </span>
          <span className="header-actions">
            <button className="icon-btn" title="Glossar & Leaderboard öffnen" onClick={() => openHomepage()}>
              <BookIcon />
            </button>
            <button
              className={`icon-btn${showSettings ? ' is-active' : ''}`}
              title="Einstellungen"
              aria-pressed={showSettings}
              onClick={() => setShowSettings((s) => !s)}
            >
              <GearIcon />
            </button>
          </span>
        </div>
        <UserStats />
      </header>

      {showSettings && (
        <div className="panel-body">
          <Settings user={user} onClose={() => setShowSettings(false)} />
        </div>
      )}

      {/* Bleibt gemountet, damit Ansicht und Stimmen beim Öffnen der Einstellungen erhalten bleiben. */}
      <div hidden={showSettings}>
        <SearchBox value={input} onChange={setInput} onSubmit={lookup} inputRef={searchRef} />
        <main className="panel-body">
          {view.kind === 'empty' && (
            <div className="empty">
              <p>
                <strong>Markiere einen Begriff</strong> auf einer Webseite und wähle per Rechtsklick{' '}
                <em>„Mit context.ai erklären“</em>
                {shortcut ? (
                  <>
                    {' '}
                    – oder drücke <kbd>{shortcut}</kbd>
                  </>
                ) : null}
                .
              </p>
              <p className="muted">Du kannst auch oben direkt nach einem Begriff suchen.</p>
              <button className="btn btn-ghost" onClick={() => openHomepage()}>
                Zum Glossar
              </button>
            </div>
          )}

          {view.kind === 'loading' && <p className="muted center">Suche „{view.query}“ …</p>}

          {view.kind === 'error' && (
            <div className="card">
              <p className="error-text">{view.message}</p>
              <button className="btn btn-secondary" onClick={() => lookup(view.query)}>
                Erneut versuchen
              </button>
            </div>
          )}

          {view.kind === 'term' && (
            <TermView
              key={requestId.current}
              user={user}
              term={view.term}
              initialExplanations={view.explanations}
              highlightId={view.highlightId}
              query={view.query}
            />
          )}

          {view.kind === 'unknown' && (
            <UnknownTerm
              key={requestId.current}
              user={user}
              query={view.query}
              existingTerm={view.existingTerm}
              dictionary={view.dictionary}
              onExplained={showExplained}
            />
          )}
        </main>
      </div>
    </div>
  );
}
