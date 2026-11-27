// Hand-drawn style line art for the dashboard shortcut cards.
// Ink strokes follow the theme; violet blocks are the accent.

const ink = {
  fill: "none",
  stroke: "var(--pd-ink)",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const V = "var(--pd-violet)";
const PAPER = "var(--pd-paper)";

/** Calendar with rings and a cursor — "Explore events". */
export function CalendarArt() {
  return (
    <svg viewBox="0 0 120 108" aria-hidden>
      <path
        {...ink}
        d="M24 22h66a6 6 0 0 1 6 6v60l-10 10H24a6 6 0 0 1-6-6V28a6 6 0 0 1 6-6Z"
        fill={PAPER}
      />
      <path d="M18 28a6 6 0 0 1 6-6h66a6 6 0 0 1 6 6v10H18Z" fill={V} />
      <path {...ink} d="M18 38h78M86 98V88h10" />
      {[32, 46, 60, 74].map((x) => (
        <path key={x} {...ink} d={`M${x} 26c0-8 8-8 8 0v4`} />
      ))}
      <path {...ink} strokeDasharray="4 5" d="M48 52h32v26H48z" />
      <rect x="26" y="50" width="12" height="10" rx="2" fill={V} />
      <path {...ink} d="M26 66h12v10H26zM26 82h12" />
      <path {...ink} d="m78 70 14 6-6 3 5 7-3 2-5-7-4 5Z" fill={PAPER} />
    </svg>
  );
}

/** Tickets hanging on a line — "My bookings". */
export function TicketsArt() {
  return (
    <svg viewBox="0 0 120 108" aria-hidden>
      <path {...ink} d="M8 18c30 10 74 10 104 0" />
      <g transform="rotate(-24 34 52)">
        <rect
          x="18"
          y="30"
          width="34"
          height="48"
          rx="4"
          {...ink}
          fill={PAPER}
        />
        <path d="M24 40h22v8H24z" fill={V} />
        <path {...ink} d="M24 56h20M24 63h14" />
      </g>
      <g transform="rotate(10 64 56)">
        <rect
          x="48"
          y="28"
          width="32"
          height="50"
          rx="4"
          {...ink}
          fill={PAPER}
        />
        <path {...ink} strokeWidth={5} d="M56 52 72 40" stroke={V} />
        <path {...ink} d="M56 62h16M56 69h10" />
      </g>
      <g transform="rotate(18 94 50)">
        <rect
          x="80"
          y="24"
          width="28"
          height="40"
          rx="4"
          {...ink}
          fill={PAPER}
        />
        <circle cx="94" cy="40" r="7" {...ink} />
        <path {...ink} d="m90.5 40 2.5 2.5 4.5-5" />
      </g>
      <path {...ink} d="M34 22v8M64 24v6M94 20v6" />
    </svg>
  );
}

/** Browser window with chat bubbles — "Clubs". */
export function ClubsArt() {
  return (
    <svg viewBox="0 0 120 108" aria-hidden>
      <rect x="14" y="18" width="78" height="58" rx="8" {...ink} fill={PAPER} />
      <path d="M14 26a8 8 0 0 1 8-8h62a8 8 0 0 1 8 8v6H14Z" fill={V} />
      <path {...ink} d="M14 32h78" />
      <rect x="26" y="42" width="54" height="14" rx="7" {...ink} />
      <path {...ink} d="m40 46 6 3 6-3M40 46v6h12v-6" />
      <path {...ink} d="M26 64h30" />
      <path {...ink} d="M92 10h8M104 6l6 6m0-6-6 6" />
      <rect x="30" y="82" width="12" height="8" rx="2" fill={V} />
      <rect x="46" y="82" width="12" height="8" rx="2" {...ink} />
      <rect x="62" y="82" width="34" height="8" rx="4" {...ink} />
      <rect x="22" y="94" width="10" height="7" rx="2" {...ink} />
    </svg>
  );
}

/** Gift box held by two hands, for the violet promo card. */
export function GiftArt() {
  const w = {
    fill: "none",
    stroke: "#fff",
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <svg viewBox="0 0 120 104" aria-hidden>
      <path {...w} d="M38 40h44v30H38z" fill="#14132b" />
      <path {...w} d="M34 32h52v8H34zM60 32v38" />
      <path
        {...w}
        d="M60 32c-6-12-20-12-18-2 1 4 10 2 18 2Zm0 0c6-12 20-12 18-2-1 4-10 2-18 2Z"
      />
      <path
        {...w}
        d="M16 64c6 6 14 18 26 20 8 1 16-2 18-8M104 64c-6 6-14 18-26 20-8 1-16-2-18-8"
        fill="#fff"
        fillOpacity={0.95}
      />
      <path
        stroke="#14132b"
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
        d="M28 74c4 3 8 6 12 6M92 74c-4 3-8 6-12 6"
      />
      <path
        {...w}
        d="M24 22l3-6M94 14l6 6m0-6-6 6M30 8l4 2M86 26h6M20 40h5M100 40l4 3"
      />
      <circle cx="78" cy="8" r="2.5" fill="#fff" />
    </svg>
  );
}

/** Decorative orbit lines behind the board. */
export function Orbits() {
  return (
    <svg
      className="pd-orbits"
      viewBox="0 0 1440 1000"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        d="M-40 760C240 520 420 980 760 720S1220 300 1500 420"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M1080 -20c120 180 380 160 400 360"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M300 1040c80-120 300-140 420-40"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/** Curved violet rail shape (bulges into the board). */
export function RailShape() {
  return (
    <svg
      className="pd-rail-shape"
      viewBox="0 0 104 640"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M0 0c0 50 18 72 52 88 30 14 52 40 52 84v296c0 44-22 70-52 84C18 568 0 590 0 640Z"
      />
    </svg>
  );
}
