import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const configMissing = !url || !anonKey;

// Im MVP gibt es kein Supabase-Auth: keine Session speichern oder erneuern.
// Der anon-Key darf nur die Views lesen und die RPC-Funktionen aufrufen (siehe schema.sql).
export const supabase = createClient(url || 'http://localhost', anonKey || 'missing', {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
