/**
 * app/sb/[...path]/route.ts
 *
 * Same-origin proxy for the browser Supabase client.
 *
 * Some ISPs block *.supabase.co at the DNS level, so the browser cannot reach
 * Supabase directly. The browser client (lib/supabase/browserClient.ts) points
 * at `<site>/sb` instead, and this route forwards the request to the real
 * project using supabaseFetch (DNS-over-HTTPS for *.supabase.co).
 *
 * Only the REST and Storage APIs are forwarded. The caller's own apikey /
 * Authorization headers are passed through untouched, so RLS applies exactly
 * as it would for a direct call; this route adds no privileges.
 */

import { supabaseFetch } from "@/lib/supabase/resilient-fetch";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UPSTREAM = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(
  /\/+$/,
  ""
);
const ALLOWED_PREFIXES = ["rest/v1/", "storage/v1/"];

const FORWARD_REQUEST_HEADERS = [
  "accept",
  "accept-profile",
  "apikey",
  "authorization",
  "cache-control",
  "content-profile",
  "content-type",
  "if-none-match",
  "prefer",
  "range",
  "x-client-info",
  "x-upsert",
];

// undici decodes the body, so encoding/length from upstream no longer apply.
const DROP_RESPONSE_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "keep-alive",
  "transfer-encoding",
]);

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxy(req: Request, ctx: RouteContext) {
  if (!UPSTREAM) {
    return Response.json(
      { error: "NEXT_PUBLIC_SUPABASE_URL is not set" },
      { status: 500 }
    );
  }

  const { path } = await ctx.params;
  const subPath = path.map(encodeURIComponent).join("/");
  if (
    path.some((p) => p === ".." || p === ".") ||
    !ALLOWED_PREFIXES.some((p) => `${subPath}/`.startsWith(p))
  ) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const search = new URL(req.url).search;
  const headers = new Headers();
  for (const name of FORWARD_REQUEST_HEADERS) {
    const value = req.headers.get(name);
    if (value) headers.set(name, value);
  }

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  let upstream: Response;
  try {
    upstream = await supabaseFetch(`${UPSTREAM}/${subPath}${search}`, {
      method: req.method,
      headers,
      body: hasBody ? await req.arrayBuffer() : undefined,
      redirect: "manual",
      cache: "no-store",
    });
  } catch (err) {
    console.error("[sb-proxy] upstream error:", err);
    return Response.json(
      { message: "Could not reach Supabase", error: "fetch failed" },
      { status: 502 }
    );
  }

  const out = new Headers();
  upstream.headers.forEach((value, name) => {
    if (!DROP_RESPONSE_HEADERS.has(name.toLowerCase())) out.set(name, value);
  });

  return new Response(req.method === "HEAD" ? null : upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: out,
  });
}

export const GET = proxy;
export const HEAD = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
