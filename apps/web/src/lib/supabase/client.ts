import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cachedBrowserClient: SupabaseClient | null = null;

/**
 * Creates a singleton browser Supabase client using the non-secret publishable key.
 * Returns null if Supabase env vars have not been configured yet.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  if (
    !url ||
    !publishableKey ||
    url.includes('CHANGE_ME_PROJECT_REF') ||
    publishableKey.includes('REPLACE_WITH')
  ) {
    return null;
  }

  if (!cachedBrowserClient) {
    cachedBrowserClient = createClient(url, publishableKey);
  }

  return cachedBrowserClient;
}
