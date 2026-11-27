import "./hero-art.css";

/**
 * Chrome four-point star inside a tilted ring, with needle spikes.
 * Pure SVG + CSS/SMIL animation (no JS), so it renders on the server.
 * Animations live in app/landing.css (.lp-star*).
 */
export function HeroStar({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 400"
      className={`lp-star ${className}`}
      aria-hidden
      focusable="false"
    >
      <defs>
        {/* Body: lilac chrome, light from the top-left. */}
        <linearGradient
          id="lp-star-body"
          x1="0.15"
          y1="0.1"
          x2="0.85"
          y2="0.95"
        >
          <stop offset="0" stopColor="#fbe9ff" />
          <stop offset="0.28" stopColor="#d79bff" />
          <stop offset="0.55" stopColor="#8d3fd6" />
          <stop offset="0.78" stopColor="#c27cf2" />
          <stop offset="1" stopColor="#5a1f9c" />
        </linearGradient>
        {/* Moving sheen across the body. */}
        <linearGradient
          id="lp-star-sheen"
          x1="0"
          y1="0"
          x2="1"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="0.65" stopColor="#fff" stopOpacity="0" />
          <animateTransform
            attributeName="gradientTransform"
            type="translate"
            values="-1 -1; 1 1; 1 1"
            keyTimes="0; 0.45; 1"
            dur="5.5s"
            repeatCount="indefinite"
          />
        </linearGradient>
        <radialGradient id="lp-star-hi" cx="0.38" cy="0.34" r="0.45">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lp-star-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4e6ff" />
          <stop offset="0.35" stopColor="#9b6bd6" />
          <stop offset="0.6" stopColor="#e9d4ff" />
          <stop offset="1" stopColor="#6b3aa8" />
        </linearGradient>
        <linearGradient id="lp-star-needle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f6e8ff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#f6e8ff" />
          <stop offset="1" stopColor="#c99bff" />
        </linearGradient>
        <filter id="lp-star-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" result="b" />
          <feColorMatrix
            in="b"
            values="0 0 0 0 0.62  0 0 0 0 0.3  0 0 0 0 1  0 0 0 0.75 0"
          />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g className="lp-star-tilt">
        {/* Needles: thin chrome spikes along the star's axes. */}
        <g className="lp-star-needles">
          <path d="M197 200 L200 30 L203 200 Z" fill="url(#lp-star-needle)" />
          <path d="M200 197 L10 200 L200 203 Z" fill="url(#lp-star-needle)" />
          <path d="M200 197 L395 200 L200 203 Z" fill="url(#lp-star-needle)" />
          <path d="M197 200 L200 392 L203 200 Z" fill="url(#lp-star-needle)" />
        </g>

        {/* Ring sits behind the star and slowly wobbles. */}
        <ellipse
          className="lp-star-ring"
          cx="200"
          cy="200"
          rx="132"
          ry="120"
          fill="none"
          stroke="url(#lp-star-ring)"
          strokeWidth="5"
        />

        {/* Inflated four-point star. */}
        <g className="lp-star-body" filter="url(#lp-star-glow)">
          <path
            d="M200 72 C214 150 250 186 328 200 C250 214 214 250 200 328 C186 250 150 214 72 200 C150 186 186 150 200 72 Z"
            fill="url(#lp-star-body)"
          />
          {/* Seams from the center to each point, like a foil balloon. */}
          <path
            d="M200 86 L200 314 M86 200 L314 200"
            stroke="#fff"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M200 72 C214 150 250 186 328 200 C250 214 214 250 200 328 C186 250 150 214 72 200 C150 186 186 150 200 72 Z"
            fill="url(#lp-star-hi)"
          />
          <path
            d="M200 72 C214 150 250 186 328 200 C250 214 214 250 200 328 C186 250 150 214 72 200 C150 186 186 150 200 72 Z"
            fill="url(#lp-star-sheen)"
            style={{ mixBlendMode: "overlay" }}
          />
        </g>
      </g>
    </svg>
  );
}

/**
 * Small flat version for the header logo. Pass a unique `gradientId` when the
 * mark appears more than once on a page: a gradient defined inside a hidden
 * (display:none) copy can't paint the others.
 */
export function StarMark({
  className = "",
  gradientId = "lp-mark",
}: {
  className?: string;
  gradientId?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe9ff" />
          <stop offset="0.5" stopColor="#b46cf0" />
          <stop offset="1" stopColor="#6a2bb5" />
        </linearGradient>
      </defs>
      <ellipse
        cx="12"
        cy="12"
        rx="9.5"
        ry="8.6"
        fill="none"
        stroke="#c9a4f5"
        strokeOpacity="0.7"
        strokeWidth="1"
        transform="rotate(-18 12 12)"
      />
      <path
        d="M12 3 C12.9 8.4 15.6 11.1 21 12 C15.6 12.9 12.9 15.6 12 21 C11.1 15.6 8.4 12.9 3 12 C8.4 11.1 11.1 8.4 12 3 Z"
        fill={`url(#${gradientId})`}
        transform="rotate(-18 12 12)"
      />
    </svg>
  );
}
