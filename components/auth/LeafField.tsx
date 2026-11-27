"use client";

import { useEffect, useRef } from "react";

// Interactive falling leaves for the sign-in scene.
// - leaves flutter down, land on the meadow, rest, then fade
// - the cursor pushes nearby leaves away; moving fast makes a gust
// - quick swipes shake new leaves loose; a click throws a burst
// - resting leaves get kicked back up when the cursor sweeps past

const COLORS = ["#d9483b", "#e8763f", "#f2a03d", "#b8352c", "#f08a5d"];
// Path2D is browser-only, so the shapes are built inside the effect.
const LEAF_D =
  "M0-18c9 6 15 14 15 22 0 8-7 14-15 14S-15 12-15 4C-15-4-9-12 0-18Z";
const VEIN_D = "M0-12v26M0-2l-6-4M0-2l6-4M0 6l-7-4M0 6l7-4";

const MAX = 90;
const BASE = 26; // leaves kept in the air without interaction
const REACH = 130; // cursor influence radius, px

type Leaf = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  phase: number;
  flip: number; // flutter speed (3D flip illusion)
  ground: number; // y where this leaf lands
  rest: number; // seconds spent resting; -1 while airborne
  alpha: number;
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function makeLeaf(w: number, h: number, at?: { x: number; y: number }): Leaf {
  return {
    x: at?.x ?? rand(-20, w + 20),
    y: at?.y ?? rand(-120, -20),
    vx: rand(-10, 10),
    vy: rand(20, 50),
    rot: rand(0, Math.PI * 2),
    vr: rand(-1.5, 1.5),
    size: rand(0.55, 1.05),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    phase: rand(0, Math.PI * 2),
    flip: rand(1.5, 3.5),
    ground: h * rand(0.84, 0.97),
    rest: -1,
    alpha: 1,
  };
}

export function LeafField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const scene = canvas?.closest<HTMLElement>(".az");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !scene || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const LEAF = new Path2D(LEAF_D);
    const VEIN = new Path2D(VEIN_D);

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = scene.clientWidth;
      h = scene.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Start with leaves spread over the whole height, mid-fall.
    const leaves: Leaf[] = Array.from({ length: BASE }, () => {
      const l = makeLeaf(w, h);
      l.y = rand(-40, h * 0.8);
      return l;
    });

    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, t: 0, active: false };
    let spawnBudget = 0;

    const onMove = (e: PointerEvent) => {
      const r = scene.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const now = performance.now();
      const dt = Math.max(16, now - mouse.t) / 1000;
      if (mouse.active) {
        // smoothed cursor velocity, px/s
        mouse.vx = mouse.vx * 0.6 + ((x - mouse.x) / dt) * 0.4;
        mouse.vy = mouse.vy * 0.6 + ((y - mouse.y) / dt) * 0.4;
      }
      mouse.x = x;
      mouse.y = y;
      mouse.t = now;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
      mouse.x = mouse.y = -9999;
    };
    const onDown = (e: PointerEvent) => {
      // Clicks inside the form are for the form.
      if ((e.target as Element).closest(".az-card, a, button, input")) return;
      onMove(e);
      for (let i = 0; i < 12 && leaves.length < MAX + 12; i++) {
        const l = makeLeaf(w, h, { x: mouse.x, y: mouse.y });
        const a = rand(0, Math.PI * 2);
        const s = rand(160, 380);
        l.vx = Math.cos(a) * s;
        l.vy = Math.sin(a) * s - 120;
        l.vr = rand(-8, 8);
        leaves.push(l);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const speed = Math.hypot(mouse.vx, mouse.vy);

      // Fast swipes shake new leaves loose near the cursor.
      if (mouse.active && speed > 500) {
        spawnBudget += dt * Math.min(14, speed / 120);
        while (spawnBudget >= 1 && leaves.length < MAX) {
          spawnBudget -= 1;
          const l = makeLeaf(w, h, {
            x: mouse.x + rand(-30, 30),
            y: mouse.y + rand(-30, 30),
          });
          l.vx = mouse.vx * 0.25 + rand(-40, 40);
          l.vy = mouse.vy * 0.25 + rand(-40, 20);
          leaves.push(l);
        }
      }
      // cursor velocity fades when it stops moving
      mouse.vx *= 0.9;
      mouse.vy *= 0.9;

      ctx.clearRect(0, 0, w, h);
      let airborne = 0;

      for (let i = leaves.length - 1; i >= 0; i--) {
        const l = leaves[i];
        const dx = l.x - mouse.x;
        const dy = l.y - mouse.y;
        const d = Math.hypot(dx, dy);
        const near = d < REACH ? 1 - d / REACH : 0;

        if (l.rest >= 0) {
          // resting on the grass: a passing cursor kicks it back up
          l.rest += dt;
          if (near > 0.25 && speed > 120) {
            l.rest = -1;
            l.vy = -rand(180, 340) * near;
            l.vx = mouse.vx * 0.4 + (dx / (d || 1)) * 120;
            l.vr = rand(-8, 8);
            l.ground = h * rand(0.84, 0.97);
          } else {
            l.vx *= 0.9;
            l.x += l.vx * dt;
            if (l.rest > 5) l.alpha -= dt * 0.6;
          }
        } else {
          airborne++;
          // flutter: sideways sway + lift as it tilts
          const sway = Math.sin(t * 1.6 + l.phase);
          l.vx += sway * 34 * dt;
          l.vy += (55 * l.size - l.vy) * 1.2 * dt; // settle to fall speed
          if (near > 0) {
            // push away from the cursor, plus a share of its motion
            const f = near * near;
            l.vx += ((dx / (d || 1)) * 900 + mouse.vx * 2.2) * f * dt;
            l.vy += ((dy / (d || 1)) * 900 + mouse.vy * 2.2) * f * dt;
            l.vr += (mouse.vx > 0 ? 1 : -1) * f * 12 * dt;
          }
          l.vx *= 1 - 0.8 * dt;
          l.vr *= 1 - 0.6 * dt;
          l.x += l.vx * dt;
          l.y += l.vy * dt;
          l.rot += (l.vr + sway * 0.8) * dt;
          if (l.y >= l.ground && l.vy > 0) {
            l.y = l.ground;
            l.vy = 0;
            l.vr = 0;
            l.rest = 0;
          }
          // wrap sideways so gusts don't empty the sky
          if (l.x < -60) l.x = w + 40;
          else if (l.x > w + 60) l.x = -40;
        }

        if (l.alpha <= 0 || l.y < -400) {
          leaves.splice(i, 1);
          continue;
        }

        const flip = l.rest >= 0 ? 0.45 : Math.cos(t * l.flip + l.phase) * 0.85;
        ctx.save();
        ctx.globalAlpha = Math.max(0, l.alpha);
        ctx.translate(l.x, l.y);
        ctx.rotate(l.rot);
        ctx.scale(l.size * (Math.abs(flip) * 0.75 + 0.25), l.size);
        ctx.fillStyle = l.color;
        ctx.shadowColor = "rgba(120,40,20,0.18)";
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 3;
        ctx.fill(LEAF);
        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(80,20,10,0.4)";
        ctx.lineWidth = 1.3;
        ctx.stroke(VEIN);
        ctx.restore();
      }

      // keep the sky stocked
      if (airborne < BASE && leaves.length < MAX && Math.random() < dt * 4)
        leaves.push(makeLeaf(w, h));

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="az-canvas" aria-hidden />;
}
