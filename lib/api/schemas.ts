/**
 * lib/api/schemas.ts
 *
 * Zod validation schemas for every API route under app/api/.
 * Each schema describes only the fields that the route reads from the request;
 * server-generated values (IDs, timestamps, status) are NOT validated here.
 *
 * Validation is intentionally strict:
 *   - no .passthrough() — extra fields are stripped
 *   - string fields are .trim()'d at the schema level
 *   - enums are exhaustive
 */

import { z } from "zod";

// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

/** Non-empty trimmed string. */
const nonEmptyString = (label: string) =>
  z.string().trim().min(1, `${label} is required`);

/** UUID-shaped ID from the client. z.guid() keeps zod 3's loose format
 *  check; z.uuid() would also reject non-RFC version/variant digits. */
const uuid = z.guid("Must be a valid UUID");

/** ISO-8601 datetime string that can be parsed by Date. */
const isoDatetime = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .refine((s) => !isNaN(Date.parse(s)), {
      message: `${label} must be a valid ISO-8601 datetime`,
    });

/** Positive integer — used for participant counts, budgets, etc. */
const positiveInt = (label: string) =>
  z.coerce
    .number({ error: `${label} must be a number` })
    .int(`${label} must be a whole number`)
    .positive(`${label} must be greater than 0`);

/** Non-negative number — allows 0 (e.g. estimated_budget). */
const nonNegativeNumber = (label: string) =>
  z.coerce
    .number({ error: `${label} must be a number` })
    .min(0, `${label} must be 0 or greater`);

// ---------------------------------------------------------------------------
// Allowed storage bucket names (mirrors the allowlists in the route files)
// ---------------------------------------------------------------------------
export const ALLOWED_STORAGE_BUCKETS = [
  "permission-letters",
  "event-reports",
  "profile-avatars",
  "event-assets",
] as const;

export type AllowedBucket = (typeof ALLOWED_STORAGE_BUCKETS)[number];

// ---------------------------------------------------------------------------
// POST /api/auth/register  (JSON body)
// ---------------------------------------------------------------------------

export const registerSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .min(1, "Email is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
  full_name: z.string().trim().min(1, "Full name is required").max(100),
});

export type RegisterInput = z.infer<typeof registerSchema>;

// ---------------------------------------------------------------------------
// POST /api/events/create  (multipart/form-data — fields only, not the file)
// ---------------------------------------------------------------------------

/**
 * Validates the text fields extracted from the FormData.
 * The actual File object is validated separately in the route (MIME type,
 * size) because Zod cannot operate on a Blob/File instance.
 */
export const createEventSchema = z
  .object({
    name: nonEmptyString("Event name"),
    theme: nonEmptyString("Event theme"),
    start_datetime: isoDatetime("Start datetime"),
    end_datetime: isoDatetime("End datetime"),
    estimated_participants: positiveInt("Estimated participants"),
    estimated_budget: nonNegativeNumber("Estimated budget"),
    club_id: uuid.describe("Club ID"),
    event_type: z.enum(["free", "paid"], {
      error: 'Event type must be "free" or "paid"',
    }),
  })
  .refine((d) => new Date(d.end_datetime) >= new Date(d.start_datetime), {
    message: "End datetime must be after start datetime",
    path: ["end_datetime"],
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;

// ---------------------------------------------------------------------------
// POST /api/storage/upload  (multipart/form-data — text fields only)
// ---------------------------------------------------------------------------

export const storageUploadSchema = z.object({
  bucket: z.enum(ALLOWED_STORAGE_BUCKETS, {
    error: `Bucket must be one of: ${ALLOWED_STORAGE_BUCKETS.join(", ")}`,
  }),
  /**
   * Storage path for the file. Authorization is handled separately in the
   * route — this schema only checks for structural validity (no '..' segments).
   */
  path: z
    .string()
    .trim()
    .min(1, "Path is required")
    .refine((p) => !p.includes(".."), {
      message: "Path must not contain '..' directory traversal",
    }),
});

export type StorageUploadInput = z.infer<typeof storageUploadSchema>;

// ---------------------------------------------------------------------------
// POST /api/storage/delete  (JSON body)
// ---------------------------------------------------------------------------

export const storageDeleteSchema = z.object({
  bucket: z.enum(ALLOWED_STORAGE_BUCKETS, {
    error: `Bucket must be one of: ${ALLOWED_STORAGE_BUCKETS.join(", ")}`,
  }),
  path: z
    .string()
    .trim()
    .min(1, "Path is required")
    .refine((p) => !p.includes(".."), {
      message: "Path must not contain '..' directory traversal",
    }),
});

export type StorageDeleteInput = z.infer<typeof storageDeleteSchema>;

// ---------------------------------------------------------------------------
// PATCH /api/me  (JSON body — all fields optional)
// ---------------------------------------------------------------------------

// Strict: extra fields are rejected — never write unexpected columns to users.
export const patchMeSchema = z.strictObject(
  {
    first_name: z
      .string()
      .trim()
      .max(100, "First name too long")
      .nullable()
      .optional(),
    last_name: z
      .string()
      .trim()
      .max(100, "Last name too long")
      .nullable()
      .optional(),
    phone_number: z
      .string()
      .trim()
      .max(20, "Phone number too long")
      .regex(/^[+\d\s\-().]*$/, "Phone number contains invalid characters")
      .nullable()
      .optional(),
  },
  "Unexpected fields in request body"
);

export type PatchMeInput = z.infer<typeof patchMeSchema>;

// ---------------------------------------------------------------------------
// PATCH /api/partner/convert  (optional body: the club's display name)
// ---------------------------------------------------------------------------

/**
 * Who converts is decided by the session alone. The body may only carry
 * the club name chosen at organizer sign-up; anything else is rejected.
 */
export const partnerConvertSchema = z.strictObject({
  club_name: z
    .string()
    .trim()
    .min(2, "Club name is too short")
    .max(80)
    .optional(),
});

export type PartnerConvertInput = z.infer<typeof partnerConvertSchema>;

// ---------------------------------------------------------------------------
// PATCH /api/me/password  (JSON body)
// ---------------------------------------------------------------------------

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "Current password is required"),
    new_password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password is too long"),
  })
  .refine((v) => v.new_password !== v.current_password, {
    message: "New password must be different from the current one",
    path: ["new_password"],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

// ---------------------------------------------------------------------------
// POST /api/events/[id]/registration  (JSON body)
// ---------------------------------------------------------------------------

export const eventRegistrationSchema = z.object({
  /** Required when the event sells tickets; ignored otherwise. */
  ticket_id: uuid.optional(),
});

export type EventRegistrationInput = z.infer<typeof eventRegistrationSchema>;

/** Event ID from the route path. */
export const eventIdSchema = uuid;
