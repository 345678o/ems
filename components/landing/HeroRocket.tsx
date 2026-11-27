/**
 * Chrome rocket for the landing hero: iridescent body (violet → pearl →
 * pink → gold → cyan, like oil on metal), dark porthole, swept fins and a
 * flickering magenta exhaust. Pure SVG so it stays sharp at any size; the
 * tilt, float and flame motion live in landing.css (.lp-hero-rocket).
 */
export function HeroRocket({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 330"
      className={className}
      aria-hidden
      focusable="false"
    >
      <defs>
        {/* Body: thin-film colours running across the curve. */}
        <linearGradient id="hr-body" x1="0" y1="0" x2="1" y2="0.18">
          <stop offset="0" stopColor="#1d1650" />
          <stop offset="0.14" stopColor="#5b5bd6" />
          <stop offset="0.3" stopColor="#eef0ff" />
          <stop offset="0.4" stopColor="#c7b8ff" />
          <stop offset="0.52" stopColor="#f2a7f4" />
          <stop offset="0.62" stopColor="#ffd98a" />
          <stop offset="0.74" stopColor="#7fe6f3" />
          <stop offset="0.88" stopColor="#4b3fb8" />
          <stop offset="1" stopColor="#17123f" />
        </linearGradient>
        {/* Darkens the lower body so it reads as a turned solid. */}
        <linearGradient id="hr-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.45" stopColor="#0b0826" stopOpacity="0" />
          <stop offset="1" stopColor="#0b0826" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="hr-fin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9d2ff" />
          <stop offset="0.35" stopColor="#8b7cf0" />
          <stop offset="0.7" stopColor="#f0a5e8" />
          <stop offset="1" stopColor="#2a2170" />
        </linearGradient>
        <linearGradient id="hr-fin-r" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fe6f3" />
          <stop offset="0.4" stopColor="#6a5ae0" />
          <stop offset="0.8" stopColor="#ffd98a" />
          <stop offset="1" stopColor="#231a63" />
        </linearGradient>
        <radialGradient id="hr-glass" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#5a4bb5" />
          <stop offset="0.45" stopColor="#1a1446" />
          <stop offset="1" stopColor="#07061a" />
        </radialGradient>
        <linearGradient id="hr-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#a99cf5" />
          <stop offset="1" stopColor="#3b2f8f" />
        </linearGradient>
        <linearGradient id="hr-nozzle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2b2266" />
          <stop offset="0.45" stopColor="#c9c2ff" />
          <stop offset="1" stopColor="#1c1550" />
        </linearGradient>
        <linearGradient id="hr-flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.25" stopColor="#f5b5ff" />
          <stop offset="0.6" stopColor="#c04bff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
        </linearGradient>
        <filter id="hr-glow" x="-60%" y="-40%" width="220%" height="180%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* Exhaust: soft glow under a crisp core. */}
      <g className="lp-rocket-flame">
        <path
          d="M78 262 Q100 345 122 262Z"
          fill="#c04bff"
          opacity="0.75"
          filter="url(#hr-glow)"
        />
        <path d="M84 260 Q100 322 116 260Z" fill="url(#hr-flame)" />
      </g>

      {/* Back fin peeks out behind the body. */}
      <path
        d="M100 196 C112 214 116 236 110 258 L100 246Z"
        fill="#2a2170"
        opacity="0.9"
      />

      {/* Fins */}
      <path
        d="M60 160 C34 176 18 214 20 262 C32 246 46 236 66 230Z"
        fill="url(#hr-fin)"
      />
      <path
        d="M140 160 C166 176 182 214 180 262 C168 246 154 236 134 230Z"
        fill="url(#hr-fin-r)"
      />

      {/* Body */}
      <path
        d="M100 6 C142 40 160 112 152 180 C148 206 142 226 134 244 H66 C58 226 52 206 48 180 C40 112 58 40 100 6Z"
        fill="url(#hr-body)"
      />
      <path
        d="M100 6 C142 40 160 112 152 180 C148 206 142 226 134 244 H66 C58 226 52 206 48 180 C40 112 58 40 100 6Z"
        fill="url(#hr-shade)"
      />
      {/* Specular streak down the lit side + a rim on the dark side. */}
      <path
        d="M80 40 C66 80 62 130 66 190"
        stroke="#ffffff"
        strokeOpacity="0.85"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M128 52 C142 96 146 150 140 204"
        stroke="#e9e3ff"
        strokeOpacity="0.35"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Porthole */}
      <circle cx="100" cy="96" r="25" fill="url(#hr-ring)" />
      <circle cx="100" cy="96" r="18.5" fill="url(#hr-glass)" />
      <path
        d="M88 88 A14 14 0 0 1 104 80"
        stroke="#ffffff"
        strokeOpacity="0.7"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      {/* Nozzle */}
      <path d="M70 242 H130 L122 264 H78Z" fill="url(#hr-nozzle)" />
      <path
        d="M70 242 H130"
        stroke="#ffffff"
        strokeOpacity="0.5"
        strokeWidth="2"
      />
    </svg>
  );
}
