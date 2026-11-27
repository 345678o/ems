import Link from "next/link";

/** Light footer band the aurora fades into. */
export function Footer() {
  return (
    <footer className="st-footer">
      <div className="mx-auto flex max-w-5xl flex-wrap items-end justify-between gap-10">
        <div>
          <p className="st-footer-word">EMS.</p>
          <p className="mt-3 max-w-xs text-sm text-[#4b4670]">
            Every club event at MLRIT, in one place. Find it, grab a pass, show
            up.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-2">
          <Link href="/events">All events</Link>
          <Link href="/bookings">My bookings</Link>
          <Link href="/clubs">Clubs</Link>
          <Link href="/certificates">Certificates</Link>
          <Link href="/calendar">Calendar</Link>
          <Link href="/welcome">Organizer login</Link>
        </nav>
      </div>
      <p className="mx-auto mt-12 max-w-5xl border-t border-[#dedbe9] pt-5 text-xs text-[#6b6593]">
        © {new Date().getFullYear()} MLRIT · Event Management System
      </p>
    </footer>
  );
}
