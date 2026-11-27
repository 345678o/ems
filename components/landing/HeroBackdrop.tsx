import { WireTerrain } from "@/components/landing/WireTerrain";
import "./hero-art.css";

/** Little stars in the purple sky above the arc: [x%, y%, delay s]. */
const TWINKLES: [number, number, number][] = [
  [8, 9, 0],
  [17, 21, 1.6],
  [29, 6, 0.8],
  [41, 14, 2.4],
  [56, 5, 1.1],
  [64, 17, 3],
  [73, 8, 0.4],
  [86, 13, 2],
  [93, 26, 1.3],
  [4, 30, 2.7],
];

/**
 * Full-bleed hero art: purple sky, glowing dark bowl, grain, twinkles and the
 * wireframe range. Place inside a `relative isolate overflow-hidden` parent;
 * every layer sits at a negative z-index behind the parent's content.
 */
export function HeroBackdrop() {
  return (
    <>
      <div aria-hidden className="lp-hero-sky" />
      <div aria-hidden className="lp-hero-arc" />
      <div aria-hidden className="lp-hero-grain" />
      <div aria-hidden className="lp-hero-twinkles">
        {TWINKLES.map(([x, y, d], i) => (
          <span
            key={i}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              ["--d" as string]: `${d}s`,
            }}
          />
        ))}
      </div>
      <WireTerrain className="lp-hero-terrain" />
      <div aria-hidden className="lp-hero-fade" />
    </>
  );
}
