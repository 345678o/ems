"use client";

import { useEffect, useRef } from "react";

/**
 * Wireframe mountain range drawn on a canvas: an irregular triangle mesh in
 * perspective, two peaks (low on the left, tall on the right) and a slow
 * rolling swell that flows toward the viewer. Follows the pointer a little.
 *
 * Draws a single still frame for prefers-reduced-motion and stops drawing
 * while off-screen.
 */

const COLS = 46;
const ROWS = 20;

/** Deterministic pseudo-random so server and client meshes never differ. */
function rand(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function gauss(x: number, mu: number, sigma: number) {
  const d = (x - mu) / sigma;
  return Math.exp(-0.5 * d * d);
}

export function WireTerrain({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Static jitter per vertex: gives the hand-made, irregular triangles.
    const jitter = Array.from({ length: (COLS + 1) * (ROWS + 1) }, (_, i) => [
      (rand(i) - 0.5) * 0.55,
      (rand(i + 9999) - 0.5) * 0.55,
    ]);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let pointer = 0; // -1..1, eased
    let pointerTarget = 0;
    const start = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const heightAt = (x: number, z: number, t: number) => {
      // Two ridges that stay put, like the reference art: a low one on the
      // left, a tall one on the right, and a quiet valley under the copy.
      const ridges =
        0.55 * gauss(x, -1.0, 0.3) * gauss(z, 0.42, 0.3) +
        0.85 * gauss(x, 0.85, 0.34) * gauss(z, 0.5, 0.34) +
        0.16 * gauss(x, 0.28, 0.12) * gauss(z, 0.22, 0.12);
      // Rolling swell that travels toward the viewer.
      const swell =
        0.035 * Math.sin(x * 5.2 + (z + t * 0.06) * 14) +
        0.025 * Math.sin(x * 9.1 - (z + t * 0.06) * 21 + 1.3);
      return Math.max(0, ridges + swell);
    };

    const project = (col: number, row: number, t: number) => {
      const idx = row * (COLS + 1) + col;
      const [jx, jz] = jitter[idx];
      const x = -1.7 + ((col + jx) / COLS) * 3.4 + pointer * 0.06;
      const z = Math.max(0, (row + jz) / ROWS); // 0 near … 1 far
      const p = 1 / (1 + z * 2.1); // perspective
      const h = heightAt(x, z, t);
      const sx = width / 2 + x * width * 0.62 * p;
      const ground = height * (0.18 + 0.92 * p);
      const sy = ground - h * height * 1.05 * p;
      return { sx, sy, p, x };
    };

    const draw = (now: number) => {
      const t = reduced ? 0 : (now - start) / 1000;
      pointer += (pointerTarget - pointer) * 0.04;
      ctx.clearRect(0, 0, width, height);

      const pts = [];
      for (let r = 0; r <= ROWS; r++) {
        const line = [];
        for (let c = 0; c <= COLS; c++) line.push(project(c, r, t));
        pts.push(line);
      }

      ctx.lineWidth = 1;
      const edge = (
        a: ReturnType<typeof project>,
        b: ReturnType<typeof project>
      ) => {
        const p = (a.p + b.p) / 2;
        // Fade toward the horizon and toward the far left/right edges.
        const side = 1 - Math.min(1, Math.abs((a.x + b.x) / 2) / 1.75) ** 4;
        const alpha = 0.62 * p ** 1.4 * side;
        if (alpha < 0.02) return;
        // Near lines lean violet, far ones fade to cool grey (like the
        // reference wireframe).
        const v = Math.min(1, p * 1.1);
        const rC = Math.round(196 - 40 * v);
        const gC = Math.round(196 - 86 * v);
        const bC = Math.round(222 + 22 * v);
        ctx.strokeStyle = `rgba(${rC}, ${gC}, ${bC}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      };

      // Far rows first so near lines sit on top.
      for (let r = ROWS; r >= 0; r--) {
        for (let c = 0; c <= COLS; c++) {
          const a = pts[r][c];
          if (c < COLS) edge(a, pts[r][c + 1]);
          if (r < ROWS) edge(a, pts[r + 1][c]);
          if (c < COLS && r < ROWS) {
            // Alternate the diagonal so cells read as triangles, not quads.
            if ((r + c) % 2 === 0) edge(a, pts[r + 1][c + 1]);
            else edge(pts[r][c + 1], pts[r + 1][c]);
          }
        }
      }

      if (!reduced && visible) raf = requestAnimationFrame(draw);
    };

    const onPointer = (e: PointerEvent) => {
      pointerTarget = (e.clientX / window.innerWidth) * 2 - 1;
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(performance.now());
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was && !reduced) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);

    if (!reduced) window.addEventListener("pointermove", onPointer);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
