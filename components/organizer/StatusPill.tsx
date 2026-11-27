import type { Registration } from "./useEventLedger";

/** Ticket status chip: waitlist wins over the registration status. */
export function StatusPill({ reg }: { reg: Registration }) {
  if (reg.pass_type === "waitlist")
    return <span className="og-pill og-pill--wait">Waitlist</span>;
  if (reg.registration_status === "approved")
    return <span className="og-pill og-pill--ok">Active</span>;
  if (reg.registration_status === "rejected")
    return <span className="og-pill og-pill--bad">Cancelled</span>;
  return <span className="og-pill og-pill--warn">Pending</span>;
}
