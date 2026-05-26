import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mock-project.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock';

// Detect if we're running with real or mock credentials
export const isMockSupabase = !process.env.NEXT_PUBLIC_SUPABASE_URL;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Reduce timeout for mock credentials to prevent long hangs
    flowType: 'pkce',
    autoRefreshToken: !isMockSupabase ? true : false,
    persistSession: !isMockSupabase ? true : false,
    detectSessionInUrl: !isMockSupabase ? true : false,
  },
  global: {
    fetch: (url, options = {}) => {
      // For mock credentials, add a short timeout to prevent indefinite hanging
      if (isMockSupabase) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 800);
        return fetch(url, { ...options, signal: controller.signal }).finally(() => {
          clearTimeout(timeoutId);
        });
      }
      return fetch(url, options);
    }
  }
});
