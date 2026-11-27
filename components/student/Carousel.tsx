"use client";

import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

/**
 * Snap-scrolling carousel with arrows and dots. Slides are the track's
 * direct children. Auto-advances when `autoMs` is set, pausing on hover,
 * focus, or when the viewer prefers reduced motion.
 */
export function Carousel({
  children,
  count,
  label,
  autoMs,
  dots = true,
  wide = false,
}: {
  children: React.ReactNode;
  count: number;
  label: string;
  autoMs?: number;
  dots?: boolean;
  /** Align slides to the 980px article column instead of 1040px. */
  wide?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((i: number) => {
    const el = track.current;
    const slide = el?.children[i] as HTMLElement | undefined;
    if (!el || !slide) return;
    el.scrollTo({
      left: slide.offsetLeft - (el.clientWidth - slide.clientWidth) / 2,
    });
  }, []);

  // Track which slide is centred.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      Array.from(el.children).forEach((c, i) => {
        const s = c as HTMLElement;
        const d = Math.abs(s.offsetLeft + s.clientWidth / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      setIndex(best);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!autoMs || paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => goTo((index + 1) % count), autoMs);
    return () => clearInterval(t);
  }, [autoMs, paused, count, index, goTo]);

  return (
    <div
      className="st-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div ref={track} className={`st-track ${wide ? "st-track--wide" : ""}`}>
        {children}
      </div>
      {count > 1 && (
        <>
          <button
            type="button"
            className="st-arrow st-arrow--l"
            aria-label="Previous"
            onClick={() => goTo(Math.max(index - 1, 0))}
            disabled={index === 0}
          >
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            className="st-arrow st-arrow--r"
            aria-label="Next"
            onClick={() => goTo(Math.min(index + 1, count - 1))}
            disabled={index === count - 1}
          >
            <ArrowRight className="size-4" aria-hidden />
          </button>
          {dots && (
            <div className="st-dots">
              {Array.from({ length: count }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Slide ${i + 1} of ${count}`}
                  aria-current={i === index}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
