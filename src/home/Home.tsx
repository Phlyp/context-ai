import { useEffect, useState } from 'react';
import type { User } from '../lib/types';
import { GearIcon } from '../components/Icons';
import { Settings } from '../components/Settings';
import { UserStats } from '../components/UserStats';
import { Glossary } from './Glossary';
import { Leaderboard } from './Leaderboard';
import { OpenTerms } from './OpenTerms';

const TABS = [
  { id: 'glossar', label: 'Glossar' },
  { id: 'leaderboard', label: 'Leaderboard' },
  { id: 'offen', label: 'Offene Begriffe' },
] as const;

type TabId = (typeof TABS)[number]['id'];

function tabFromHash(): TabId {
  const hash = location.hash.slice(1);
  return TABS.find((t) => t.id === hash)?.id ?? 'glossar';
}

// Homepage (Epic 6): Glossar (US-17), Leaderboard (US-18), offene Begriffe (US-19).
export function Home({ user }: { user: User }) {
  const [tab, setTab] = useState<TabId>(tabFromHash);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const onHash = () => setTab(tabFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div className="home">
      <header className="home-header">
        <div className="home-header-inner">
          <span className="brand brand-large">
            <span className="logo logo-small">c</span>context.ai
          </span>
          <nav className="tabs" aria-label="Bereiche">
            {TABS.map((t) => (
              <a key={t.id} href={`#${t.id}`} className={`tab${tab === t.id ? ' is-active' : ''}`}>
                {t.label}
              </a>
            ))}
          </nav>
          <span className="home-header-end">
            <UserStats />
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
      </header>

      <main className="home-main">
        {showSettings && (
          <div className="home-settings">
            <Settings user={user} onClose={() => setShowSettings(false)} />
          </div>
        )}
        {tab === 'glossar' && <Glossary user={user} />}
        {tab === 'leaderboard' && <Leaderboard user={user} />}
        {tab === 'offen' && <OpenTerms user={user} />}
      </main>
    </div>
  );
}
