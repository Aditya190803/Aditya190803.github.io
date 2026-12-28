"use client";

import { useEffect, useRef } from "react";
import { noise, person } from "@/lib/squares";

/** Size of one square's slot inside the canvas; CSS scales the whole picture. */
const SLOT = 20;
const { w, h } = person;
const INK = "#141414";
const ACCENT = "#f07050";

interface Cell {
  x: number;
  y: number;
  size: number;
  /** Order in which squares come and go with the scroll, 0 to 1. */
  turn: number;
  wait: number;
  /** How strongly the cursor is acting on it, 0 to 1. */
  lift: number;
}

/** Reads a tiny picture and returns one square for each pixel worth drawing. */
function toCells(c: CanvasRenderingContext2D, w: number, h: number) {
  const { data } = c.getImageData(0, 0, w, h);
  const cells: Cell[] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const [r, g, b, a] = data.subarray(i, i + 4);
      const light = (r * 0.3 + g * 0.6 + b * 0.1) / 255;
      // Clear pixels stay empty.
      if (a < 100 || light > 0.97) continue;
      cells.push({
        x,
        y,
        size: 0.24 + (1 - light) * 0.74,
        turn: noise(x + 3, y),
        wait: noise(y, x) * 600 + (h - y) * (800 / h),
        lift: 0,
      });
    }
  return cells;
}

/**
 * The portrait, drawn in squares that grow into place as it scrolls into view.
 * Under the cursor the squares of the face swell and those of the hair and top shrink, softly.
 */
export function Squares() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const small = document.createElement("canvas");
    small.width = w;
    small.height = h;
    const sc = small.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx || !sc) return;

    let cells: Cell[] = [];
    let seen = false;
    let start = 0;
    let built = 0;
    let frame = 0;
    let last = 0;
    let mx = -99;
    let my = -99;

    const paint = (now: number) => {
      frame = requestAnimationFrame(paint);
      if (!start) start = now;
      const t = now - start;
      // Timed, so the trail fades at one speed on every screen.
      const dt = Math.min(100, last ? now - last : 16);
      last = now;
      const rise = 1 - Math.exp(-dt / 50);
      const fall = 1 - Math.exp(-dt / 220);
      const box = canvas.getBoundingClientRect();
      const view = window.innerHeight;
      const arrive = Math.max(0, (view - box.top) / Math.min(view * 0.45, box.height + 160));
      const target = Math.min(1, arrive) * 1.4;
      built += (target - built) * 0.16;
      let busy = t < 1900 || Math.abs(target - built) > 0.002;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const c of cells) {
        const grown = Math.min(1, Math.max(0, (t - c.wait) / 450));
        if (!grown) continue;
        const kept = Math.min(1, Math.max(0, (built - c.turn) / 0.4));
        if (!kept) continue;
        const near = 0.6 * Math.max(0, 1 - Math.hypot(c.x - mx, c.y - my) / 8);
        c.lift += (near - c.lift) * (near > c.lift ? rise : fall);
        if (Math.abs(near - c.lift) > 0.01) busy = true;
        // The face keeps its features and only gets bolder; hair and top open up.
        const face = c.y > h * 0.27 && c.y < h * 0.72;
        const size = Math.min(1, c.size * (1 + c.lift * (face ? 0.7 : -0.85)));
        const s = Math.max(0.1, size) * grown * kept * SLOT * 0.94;
        // Orange only in the hair and top, never on the face.
        const spark = c.size > 0.72 && !face && noise(c.x, c.y) < (c.lift > 0.3 ? 0.08 : 0.01);
        ctx.fillStyle = spark ? ACCENT : INK;
        ctx.fillRect(c.x * SLOT + (SLOT - s) / 2, c.y * SLOT + (SLOT - s) / 2, s, s);
      }
      if (!busy) stop();
    };
    const run = () => {
      if (!frame && seen && cells.length) frame = requestAnimationFrame(paint);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    };
    person.draw(sc);
    cells = toCells(sc, w, h);

    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) run();
      else stop();
    });
    io.observe(canvas);

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = canvas.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width) * w - 0.5;
      my = ((e.clientY - r.top) / r.height) * h - 0.5;
      run();
    };
    const out = () => {
      mx = my = -99;
      run();
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", out);
    window.addEventListener("scroll", run, { passive: true });
    return () => {
      stop();
      io.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", out);
      window.removeEventListener("scroll", run);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      width={w * SLOT}
      height={h * SLOT}
      aria-hidden="true"
    />
  );
}
