/**
 * lib/supabase/browserClient.ts
 *
 * Browser-side Supabase client singleton using public anonymous credentials. Respects
 * Row Level Security (RLS) policies and includes a development-only logging fetch wrapper
 * to trace Supabase REST requests and responses.
 */

import { createClient } from "@supabase/supabase-js";
import logger from "@/lib/logger";

/**
 * Dev-only logging fetch wrapper.
 * Only active when NODE_ENV === "development" (controlled via the `logger`
 * shim which respects LOG_LEVEL). In production the standard `fetch` is used
 * directly — zero overhead.
 */
function loggingFetch(input: RequestInfo | URL, init?: RequestInit) {
  const url = typeof input === "string" ? input : (input as Request).url;
  const method = (init?.method || "GET").toUpperCase();
  // Only log Supabase REST calls; skip Next.js HMR / internal endpoints.
  const isSupabase = typeof url === "string" && url.includes("/rest/v1/");
  if (isSupabase) {
    logger.debug("[SB] →", method, url);
  }
  return fetch(input, init).then(async (res) => {
    if (isSupabase) {
      logger.debug("[SB] ←", res.status, res.statusText, method, url);
      if (!res.ok) {
        try {
          const text = await res.clone().text();
          logger.debug("[SB] body:", text);
        } catch {
          // ignore clone errors
        }
      }
    }
    return res;
  });
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/**
 * Some ISPs block *.supabase.co by DNS, so in the browser we talk to our own
 * origin at /sb and app/sb/[...path]/route.ts forwards to Supabase.
 * Set NEXT_PUBLIC_SUPABASE_PROXY=off to call Supabase directly.
 */
const useProxy =
  typeof window !== "undefined" &&
  process.env.NEXT_PUBLIC_SUPABASE_PROXY !== "off";
const clientUrl = useProxy ? `${window.location.origin}/sb` : supabaseUrl;

/**
 * Public storage URLs built in the browser point at the /sb proxy on the
 * current origin. Convert them to the real Supabase URL before saving them
 * to the database, so stored links don't depend on localhost or this proxy.
 */
export function canonicalStorageUrl(url: string): string {
  if (!useProxy || !supabaseUrl) return url;
  const prefix = `${window.location.origin}/sb`;
  return url.startsWith(prefix)
    ? supabaseUrl.replace(/\/+$/, "") + url.slice(prefix.length)
    : url;
}

export const supabase = createClient(clientUrl, supabaseAnonKey, {
  // Use the logging wrapper only during local development to avoid log noise
  // and the minor performance cost in production.
  global: {
    fetch: process.env.NODE_ENV === "development" ? loggingFetch : undefined,
  },
  auth: { persistSession: true, autoRefreshToken: true },
});
