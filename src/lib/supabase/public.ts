import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getSupabasePublicConfig } from "@/config/env";
import { publicContentMaxAgeSeconds, publicContentTag } from "@/lib/public-content-cache";

/** Anonymous, cached reads for public pages. Never use it for signed-in or private data. */
export function createPublicSupabaseClient() {
  const config = getSupabasePublicConfig();
  if (!config) return null;

  return createClient(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    db: { retry: false },
    global: {
      fetch: (input, init) => {
        const timeout = AbortSignal.timeout(5_000);
        const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
        return fetch(input, {
          ...init,
          signal,
          next: { revalidate: publicContentMaxAgeSeconds, tags: [publicContentTag] },
        });
      },
    },
  });
}
