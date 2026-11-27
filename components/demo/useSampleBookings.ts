"use client";

import { useMemo } from "react";
import { useEvents } from "@/components/discover/useEvents";
import type { Booking } from "@/components/discover/useMyBookings";
import { useDemoRole } from "@/lib/demo";

/**
 * In the student demo (no sign-in), published events dressed as sample
 * bookings so Bookings and Certificates have something to show. Returns
 * null outside the demo.
 */
export function useSampleBookings(signedIn: boolean): Booking[] | null {
  const demo = useDemoRole() === "student" && !signedIn;
  const { events } = useEvents({ approvedOnly: true });
  return useMemo(
    () =>
      demo
        ? events.slice(0, 9).map((e, i) => ({
            id: `sample-${e.id}`,
            event_id: e.id,
            registration_status: i % 4 === 1 ? "pending" : "approved",
            registration_date: null,
            pass_type: "general",
            event: e,
          }))
        : null,
    [demo, events]
  );
}
