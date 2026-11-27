/**
 * app/api/partner/convert/route.ts
 *
 * Club partner account conversion endpoint. Upgrades the authenticated user's role to
 * "club" and creates a corresponding entry in the clubs table if one does not already exist.
 */

import logger from "@/lib/logger";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { partnerConvertSchema } from "@/lib/api/schemas";
import {
  notFound,
  ok,
  serverError,
  unauthorized,
  validationError,
} from "@/lib/api/response";

export async function PATCH(req: Request) {
  // ── 1. Authentication ──────────────────────────────────────────────────────
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return unauthorized("Not authenticated");

  // ── 2. Validate body (this route takes no body; schema ensures it is empty
  //       or absent — any extra fields are rejected to prevent injection). ────
  const body = await req.json().catch(() => ({}));
  const parsed = partnerConvertSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error.issues);

  const supabase = supabaseAdmin;

  // ── 3. Load user row ───────────────────────────────────────────────────────
  const { data: user, error: userErr } = await supabase
    .from("users")
    .select("id, email, full_name, avatar_url")
    .eq("email", session.user.email)
    .maybeSingle();

  if (userErr) {
    logger.error("[/api/partner/convert] fetch user error:", userErr.message);
    return serverError("Failed to load user");
  }
  if (!user) return notFound("User not found");

  // ── 4. Promote user role to 'club' ─────────────────────────────────────────
  const { error: updErr } = await supabase
    .from("users")
    .update({ role: "club", updated_at: new Date().toISOString() })
    .eq("id", user.id);

  if (updErr) {
    logger.error("[/api/partner/convert] update role error:", updErr.message);
    return serverError("Update failed");
  }

  // ── 5. Upsert club row ─────────────────────────────────────────────────────
  const displayName =
    parsed.data.club_name ||
    user.full_name ||
    session.user.name ||
    (user.email ? user.email.split("@")[0] : "New Club");

  const { error: clubErr } = await supabase.from("clubs").upsert(
    {
      id: user.id,
      name: displayName,
      description: "",
      owner_id: user.id,
      form_schema: {},
      avatar_url: user.avatar_url || session.user.image || null,
      email: user.email,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (clubErr) {
    logger.error("[/api/partner/convert] upsert club error:", clubErr.message);
    return serverError("Club creation failed");
  }

  return ok({ success: true });
}
