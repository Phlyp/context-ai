import { useEffect, useState } from 'react';
import type { User } from './types';

// US-01: Username und User-ID bleiben in chrome.storage.local, Side Panel und Homepage teilen sie.
const KEY = 'user';

export async function loadUser(): Promise<User | null> {
  const stored = await chrome.storage.local.get(KEY);
  return (stored[KEY] as User | undefined) ?? null;
}

export function saveUser(user: User): Promise<void> {
  return chrome.storage.local.set({ [KEY]: user });
}

export function clearUser(): Promise<void> {
  return chrome.storage.local.remove(KEY);
}

/** Aktueller Nutzer; `undefined` solange noch geladen wird. */
export function useStoredUser(): User | null | undefined {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    loadUser().then(setUser);
    const onChange = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (area === 'local' && KEY in changes) setUser((changes[KEY].newValue as User | undefined) ?? null);
    };
    chrome.storage.onChanged.addListener(onChange);
    return () => chrome.storage.onChanged.removeListener(onChange);
  }, []);

  return user;
}
