"use client";

import type React from "react";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

const RUMBLE_MS = 260;
const ORBIT_MS = 1700;
const EXIT_MS = 520;
const PUFF_EVERY_MS = 40;

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const easeIn = (t: number) => t * t;
const lerpAngle = (a: number, b: number, t: number) => {
  const d = ((((b - a) % 360) + 540) % 360) - 180;
  return a + d * t;
};

/**
 * Explore button that launches the hero rocket: a short rumble, one loop
 * around the "Welcome To EMS" headline with a smoke trail, then a climb off
 * the top of the screen before navigating. Reduced motion (or no rocket)
 * just navigates; without JavaScript it is a plain link.
 */
export function LaunchExplore({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const running = useRef(false);

  const launch = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // New-tab / modified clicks behave like a normal link.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (running.current) return;

    const rocket = document.querySelector<SVGSVGElement>(".lp-hero-rocket");
    const title = document.querySelector<HTMLElement>(".lp-hero-title");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!rocket || !title || still) {
      router.push(href);
      return;
    }
    running.current = true;
    setBusy(true);
    router.prefetch(href);

    // Fly a fixed-position copy so the path can leave the headline's box.
    const css = getComputedStyle(rocket);
    const w = parseFloat(css.width);
    const h = parseFloat(css.height);
    const start = rocket.getBoundingClientRect();
    const sx = start.left + start.width / 2;
    const sy = start.top + start.height / 2;
    const startRot = parseFloat(css.rotate) || -28;

    const ship = rocket.cloneNode(true) as SVGSVGElement;
    ship.removeAttribute("class");
    ship.classList.add("lp-flying-rocket");
    ship.style.width = `${w}px`;
    ship.style.height = `${h}px`;
    document.body.appendChild(ship);
    rocket.style.opacity = "0";

    const smoke = document.createElement("div");
    smoke.className = "lp-smoke";
    smoke.setAttribute("aria-hidden", "true");
    document.body.appendChild(smoke);

    // Ellipse hugging the headline, entered where the rocket already is.
    const t = title.getBoundingClientRect();
    const cx = t.left + t.width / 2;
    const cy = t.top + t.height / 2;
    const rx = t.width / 2 + w * 0.55;
    const ry = t.height / 2 + h * 0.45;
    const a0 = Math.atan2((sy - cy) / ry, (sx - cx) / rx);
    const ex = cx + rx * Math.cos(a0);
    const ey = cy + ry * Math.sin(a0);

    let x = sx;
    let y = sy;
    let rot = startRot;
    let lastPuff = 0;

    const place = () => {
      ship.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) rotate(${rot}deg)`;
    };
    const puff = (now: number) => {
      if (now - lastPuff < PUFF_EVERY_MS) return;
      lastPuff = now;
      // Nozzle: 42% of the height behind the centre, along the heading.
      const r = (rot * Math.PI) / 180;
      const nx = x - Math.sin(r) * h * 0.42;
      const ny = y + Math.cos(r) * h * 0.42;
      const p = document.createElement("span");
      p.style.left = `${nx + (Math.random() - 0.5) * 10}px`;
      p.style.top = `${ny + (Math.random() - 0.5) * 10}px`;
      p.style.setProperty("--s", `${0.6 + Math.random() * 0.7}`);
      p.style.setProperty("--dx", `${(Math.random() - 0.5) * 40}px`);
      smoke.appendChild(p);
      window.setTimeout(() => p.remove(), 1600);
    };

    const t0 = performance.now();
    const frame = (now: number) => {
      const e = now - t0;

      if (e < RUMBLE_MS) {
        // Rumble in place, nudging onto the orbit's start point.
        const k = e / RUMBLE_MS;
        x = sx + (ex - sx) * k + (Math.random() - 0.5) * 3;
        y = sy + (ey - sy) * k + (Math.random() - 0.5) * 3;
        rot = startRot;
      } else if (e < RUMBLE_MS + ORBIT_MS) {
        // One full loop (clockwise on screen) around the words.
        const k = easeInOut((e - RUMBLE_MS) / ORBIT_MS);
        const a = a0 + k * Math.PI * 2;
        x = cx + rx * Math.cos(a);
        y = cy + ry * Math.sin(a);
        const heading =
          (Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180) / Math.PI +
          90;
        rot = k < 0.12 ? lerpAngle(startRot, heading, k / 0.12) : heading;
        puff(now);
      } else if (e < RUMBLE_MS + ORBIT_MS + EXIT_MS) {
        // Break out of the loop and climb off the top of the screen.
        const k = easeIn((e - RUMBLE_MS - ORBIT_MS) / EXIT_MS);
        const ox = cx + rx * Math.cos(a0);
        const oy = cy + ry * Math.sin(a0);
        x = ox + k * window.innerWidth * 0.12;
        y = oy - k * (oy + h * 1.5);
        rot = lerpAngle(rot, 12, Math.min(1, k * 3));
        puff(now);
      } else {
        router.push(href);
        // Tidy up if this page is still showing after navigation starts.
        window.setTimeout(() => {
          ship.remove();
          smoke.remove();
          rocket.style.opacity = "";
          running.current = false;
          setBusy(false);
        }, 2500);
        return;
      }
      place();
      requestAnimationFrame(frame);
    };
    place();
    requestAnimationFrame(frame);
  };

  return (
    <a
      href={href}
      onClick={launch}
      className={className}
      aria-busy={busy}
      data-launching={busy || undefined}
    >
      {children}
    </a>
  );
}
