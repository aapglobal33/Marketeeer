import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || 'https://ktaowukedafreqbvammn.supabase.co';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

export const isSupabaseConfigured = () => {
  return !!supabaseUrl && !!supabaseAnonKey;
};

// Use placeholders if variables are missing to prevent runtime crash on initialization.
// The app checks isSupabaseConfigured() before attempting to use the client for real operations.
const url = supabaseUrl;
const key = supabaseAnonKey || 'placeholder';

export const supabase = createClient(url, key);