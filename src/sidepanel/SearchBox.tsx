import { useMemo, useState, type KeyboardEvent, type RefObject } from 'react';
import { fetchGlossary } from '../lib/api';
import { compareTermNames, matchesTerm } from '../lib/format';
import type { GlossaryEntry } from '../lib/types';
import { SearchIcon } from '../components/Icons';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (query: string) => void;
  inputRef: RefObject<HTMLInputElement>;
}

// US-07: Suchfeld mit Vorschlägen aus dem Glossar ab 2 Zeichen (Name und Synonyme, US-08).
export function SearchBox({ value, onChange, onSubmit, inputRef }: Props) {
  const [glossary, setGlossary] = useState<GlossaryEntry[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const suggestions = useMemo(() => {
    const q = value.trim().toLocaleLowerCase('de');
    if (q.length < 2) return [];
    return glossary
      .filter((g) => matchesTerm(g, q))
      .sort(
        (a, b) =>
          Number(!a.term_name.toLocaleLowerCase('de').startsWith(q)) -
            Number(!b.term_name.toLocaleLowerCase('de').startsWith(q)) || compareTermNames(a, b),
      )
      .slice(0, 6);
  }, [glossary, value]);

  const showList = open && suggestions.length > 0;

  function submit(query: string) {
    setOpen(false);
    setActive(-1);
    onSubmit(query);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' && showList) {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp' && showList) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      submit(showList && active >= 0 ? suggestions[active].term_name : value);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <div className="search">
      <div className="search-field">
        <SearchIcon />
        <input
          ref={inputRef}
          type="search"
          value={value}
          placeholder="Begriff suchen …"
          aria-label="Begriff suchen"
          aria-expanded={showList}
          aria-autocomplete="list"
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => {
            setOpen(true);
            fetchGlossary()
              .then(setGlossary)
              .catch(() => {});
          }}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
        />
      </div>
      {showList && (
        <ul className="suggestions" role="listbox">
          {suggestions.map((s, i) => {
            const alias = s.term_name.toLocaleLowerCase('de').includes(value.trim().toLocaleLowerCase('de'))
              ? null
              : s.aliases.find((a) => matchesTerm({ term_name: a, aliases: [] }, value));
            return (
              <li
                key={s.term_id}
                role="option"
                aria-selected={i === active}
                className={i === active ? 'is-active' : undefined}
                // mousedown statt click, damit der Blur des Feldes die Liste nicht vorher schließt
                onMouseDown={(e) => {
                  e.preventDefault();
                  submit(s.term_name);
                }}
              >
                <span>{s.term_name}</span>
                {alias && <span className="muted small"> ({alias})</span>}
                {s.domain_name && <span className="chip chip-small">{s.domain_name}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
