import { LeafField } from "./LeafField";

// Autumn backdrop for the sign-in page. The scenery stays still; only the
// leaves move (see LeafField). Pure SVG + canvas, no assets.

const LEAF_COLORS = ["#d9483b", "#e8763f", "#f2a03d", "#b8352c", "#f08a5d"];

/** A tree: trunk, branches and a cluster of foliage blobs that sway. */
function Tree({
  x,
  scale = 1,
  flip = false,
  tone = 0,
}: {
  x: number;
  scale?: number;
  flip?: boolean;
  tone?: number;
}) {
  const palettes = [
    ["#d9483b", "#e8634a", "#f08a5d"],
    ["#e8763f", "#f2a03d", "#f6b866"],
  ];
  const [a, b, c] = palettes[tone];
  return (
    <g
      transform={`translate(${x} 900) scale(${flip ? -scale : scale} ${scale})`}
    >
      <g>
        <path
          fill="#8e2f25"
          d="M-26 0c6-120 4-260-6-420l-70-90 16-8 66 70c-4-60-2-110 4-150h28c-4 60-2 110 4 150l70-82 16 10-80 108c-8 150-6 290 2 412Z"
        />
        <circle cx="-120" cy="-560" r="90" fill={a} />
        <circle cx="10" cy="-660" r="120" fill={b} />
        <circle cx="130" cy="-560" r="95" fill={a} />
        <circle cx="-40" cy="-520" r="80" fill={c} />
        <circle cx="70" cy="-500" r="70" fill={b} />
        <circle cx="-150" cy="-470" r="50" fill={b} />
        <circle cx="180" cy="-470" r="55" fill={c} />
      </g>
    </g>
  );
}

export function AutumnScene() {
  return (
    <div className="az-scene" aria-hidden>
      <svg
        className="az-svg"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="az-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fde9cf" />
            <stop offset="0.6" stopColor="#fbd3a4" />
            <stop offset="1" stopColor="#f7b98a" />
          </linearGradient>
          <radialGradient id="az-sun" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff6e4" />
            <stop offset="1" stopColor="#fff6e4" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1600" height="900" fill="url(#az-sky)" />
        <circle cx="800" cy="330" r="360" fill="url(#az-sun)" />

        {/* drifting clouds */}
        <g>
          <g fill="#fff8ee" opacity="0.8">
            <ellipse cx="340" cy="140" rx="110" ry="28" />
            <ellipse cx="400" cy="120" rx="70" ry="30" />
          </g>
          <g fill="#fff8ee" opacity="0.6">
            <ellipse cx="1180" cy="200" rx="130" ry="26" />
            <ellipse cx="1120" cy="180" rx="60" ry="26" />
          </g>
        </g>

        {/* far trees */}
        <g opacity="0.45">
          <Tree x={560} scale={0.5} tone={1} />
          <Tree x={1020} scale={0.55} tone={1} flip />
          <Tree x={1300} scale={0.45} tone={0} />
        </g>

        {/* meadow layers */}
        <path
          fill="#f6c27a"
          d="M0 640c260-40 520-30 800-10s560 10 800-20v290H0Z"
        />
        <path
          fill="#f2a95b"
          d="M0 720c300-30 620-20 900 0s520 10 700-10v190H0Z"
        />
        <path fill="#eb9447" d="M0 790c400-20 900-20 1600 0v110H0Z" />

        {/* bushes */}
        <g fill="#e8634a">
          <circle cx="1260" cy="720" r="44" />
          <circle cx="1310" cy="706" r="54" />
          <circle cx="1366" cy="726" r="38" />
        </g>
        <g fill="#d9483b">
          <circle cx="120" cy="860" r="60" />
          <circle cx="190" cy="880" r="50" />
          <circle cx="1500" cy="860" r="70" />
        </g>

        {/* near trees frame the card */}
        <g>
          <Tree x={90} scale={0.9} tone={0} />
          <Tree x={1500} scale={0.95} tone={0} flip />
        </g>

        {/* leaves already on the ground */}
        {[
          [260, 850, 20],
          [480, 875, -30],
          [700, 860, 60],
          [940, 880, 10],
          [1140, 855, -50],
          [1390, 880, 30],
        ].map(([x, y, r], i) => (
          <path
            key={i}
            fill={LEAF_COLORS[i % LEAF_COLORS.length]}
            transform={`translate(${x} ${y}) rotate(${r}) scale(0.6)`}
            d="M0-18c9 6 15 14 15 22 0 8-7 14-15 14S-15 12-15 4C-15-4-9-12 0-18Z"
          />
        ))}
      </svg>

      <LeafField />
    </div>
  );
}
