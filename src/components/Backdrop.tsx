"use client";

import { useEffect, useRef } from "react";
import { noise } from "@/lib/squares";

/** Spacing of the boxes, in page pixels. */
const CELL = 24;
/** Clear space around text, and how far the boxes take to come back after it. */
const CLEAR = 10;
const FEATHER = 64;
/** Everything with words in it, and the portrait. The boxes fade out around these. */
const TEXT =
  ".me,h1,h2,h3,h4,p,summary,.mono,.proof b,.proof-by,.cue,dt,dd,label,figcaption,.when,.links a,.resume-link,.mail,.foot a,.foot span,.how li,.svc li,.cv";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => n * n * (3 - 2 * n);

/** Noise with soft hills in place of single dots. */
function hills(x: number, y: number) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const u = ease(x - x0);
  const v = ease(y - y0);
  const top = noise(x0, y0) * (1 - u) + noise(x0 + 1, y0) * u;
  const low = noise(x0, y0 + 1) * (1 - u) + noise(x0 + 1, y0 + 1) * u;
  return top * (1 - v) + low * v;
}

interface Area {
  l: number;
  r: number;
  t: number;
  b: number;
}

/**
 * Boxes down both sides of the page. With every section one side swells as the other thins, and
 * a side leans a little towards the cursor while it is over that side. Boxes keep their place and only change
 * size, and they never sit behind text: they fade out around it and come back in empty space.
 */
export function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const main = document.querySelector("main");
    if (!canvas || !ctx || !main) return;
    let frame = 0;
    let last = 0;
    let flow = window.scrollY;
    let scale = 1;
    let width = 1;
    let height = 1;
    let cols = 0;
    let rows = 0;
    let quiet = new Float32Array(0);
    let words: (Area & { el: Element; sticky: boolean })[] = [];
    let stale = true;
    // The cursor in page pixels, where the boxes think it is, and how strongly they answer.
    const cursor = { x: 0, y: 0, on: false };
    let cx = 0;
    let cy = 0;
    let pull = 0;

    /** Where an element's words are; `zoom` undoes the page zoom set in globals.css. */
    const measure = (el: Element, zoom: number): Area => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const across = range.getBoundingClientRect();
      const down = el.getBoundingClientRect();
      return {
        l: across.left / zoom,
        r: across.right / zoom,
        t: down.top / zoom,
        b: down.bottom / zoom,
      };
    };

    /** Fills `quiet`: 0 behind and beside text, rising to 1 in empty space. */
    const findText = () => {
      const zoom = canvas.getBoundingClientRect().width / width;
      const at = window.scrollY / zoom;
      if (stale) {
        stale = false;
        words = Array.from(main.querySelectorAll(TEXT), (el) => {
          const a = measure(el, zoom);
          return { ...a, t: a.t + at, b: a.b + at, el, sticky: Boolean(el.closest(".sec-head")) };
        }).filter((a) => a.r > a.l && a.b > a.t);
      }
      quiet.fill(1);
      const far = CLEAR + FEATHER;
      for (const w of words) {
        // Section titles stay put while their section scrolls, so they are measured every time.
        const a = w.sticky ? measure(w.el, zoom) : { l: w.l, r: w.r, t: w.t - at, b: w.b - at };
        if (a.b < -far || a.t > height + far) continue;
        const x1 = Math.min(cols - 1, Math.floor((a.r + far) / CELL));
        const y1 = Math.min(rows - 1, Math.floor((a.b + far) / CELL));
        for (let y = Math.max(0, Math.floor((a.t - far) / CELL)); y <= y1; y++)
          for (let x = Math.max(0, Math.floor((a.l - far) / CELL)); x <= x1; x++) {
            const cx = (x + 0.5) * CELL;
            const cy = (y + 0.5) * CELL;
            const d = Math.hypot(Math.max(a.l - cx, 0, cx - a.r), Math.max(a.t - cy, 0, cy - a.b));
            const i = y * cols + x;
            quiet[i] = Math.min(quiet[i], ease(clamp((d - CLEAR - CELL / 2) / FEATHER)));
          }
      }
    };

    const paint = (now: number) => {
      const dt = Math.min(50, last ? now - last : 16);
      last = now;
      flow += (window.scrollY - flow) * (1 - Math.exp(-dt / 170));
      const lag = window.scrollY - flow;
      findText();

      const follow = 1 - Math.exp(-dt / 90);
      cx += (cursor.x - cx) * follow;
      cy += (cursor.y - cy) * follow;
      pull += ((cursor.on ? 1 : 0) - pull) * (1 - Math.exp(-dt / 180));

      // How many sections have arrived, as one smooth number.
      let step = 0;
      for (const e of main.querySelectorAll(".sec-pad, .page-head, .foot")) {
        const top = (e.getBoundingClientRect().top + lag) / window.innerHeight;
        step += ease(clamp((0.95 - top) / 0.85));
      }
      const swell = 0.5 + 0.5 * Math.sin(step * Math.PI);
      const toRight = ease(clamp((cx / width - 0.3) / 0.4));
      const slot = CELL * scale;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < rows; y++) {
        const py = (y + 0.5) * CELL;
        const lean = pull * 0.05 * Math.exp(-(((py - cy) / 170) ** 2));
        const left =
          (0.09 + 0.12 * swell) * (0.55 + 0.9 * hills(3, y / 5 + flow / 330)) +
          lean * (1 - toRight);
        const right =
          (0.09 + 0.12 * (1 - swell)) * (0.55 + 0.9 * hills(9, y / 5 - flow / 390)) +
          lean * toRight;
        for (let x = 0; x < cols; x++) {
          const px = (x + 0.5) * CELL;
          const u = px / width;
          const bank = clamp(Math.max((left - u) / 0.09, (u - 1 + right) / 0.09)) * 0.85;
          // Boxes already showing near the cursor grow a little more.
          const near = pull * Math.exp(-((px - cx) ** 2 + (py - cy) ** 2) / 24000);
          const body = Math.min(1, bank + near * 0.4 * clamp(bank * 5));
          const shown = Math.min(1, body * 6) * quiet[y * cols + x];
          if (shown < 0.03) continue;
          const warm = noise(x, y) < 0.035 + near * 0.12;
          const s = (0.1 + body * 0.66) * slot;
          ctx.globalAlpha = (warm ? 0.36 + near * 0.2 : 0.05 + body * 0.08 + near * 0.1) * shown;
          ctx.fillStyle = warm ? "#f07050" : "#141414";
          ctx.fillRect((x + 0.5) * slot - s / 2, py * scale - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
      const moving =
        Math.abs(window.scrollY - flow) > 0.2 ||
        Math.abs((cursor.on ? 1 : 0) - pull) > 0.004 ||
        (cursor.on && Math.hypot(cursor.x - cx, cursor.y - cy) > 0.5);
      if (moving) frame = requestAnimationFrame(paint);
      else frame = last = 0;
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const again = () => {
      stale = true;
      run();
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const zoom = canvas.getBoundingClientRect().width / width;
      cursor.x = e.clientX / zoom;
      cursor.y = e.clientY / zoom;
      // Only the outer strips answer; over the content and the portrait the sides stay still.
      const strip = Math.max(120, (width - 1280) / 2 + 48);
      const over = cursor.x < strip || cursor.x > width - strip;
      // Arriving at a side, start where the cursor is.
      if (!cursor.on && pull < 0.05) {
        cx = cursor.x;
        cy = cursor.y;
      }
      cursor.on = over;
      run();
    };
    const out = () => {
      cursor.on = false;
      run();
    };

    const resized = new ResizeObserver(() => {
      scale = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, canvas.clientWidth);
      height = canvas.clientHeight;
      canvas.width = width * scale;
      canvas.height = height * scale;
      cols = Math.ceil(width / CELL);
      rows = Math.ceil(height / CELL);
      quiet = new Float32Array(cols * rows);
      again();
    });
    // Text moves when the page changes, a question opens or the fonts arrive.
    const moved = new ResizeObserver(again);
    const swapped = new MutationObserver(again);
    resized.observe(canvas);
    moved.observe(main);
    swapped.observe(main, { childList: true, subtree: true });
    document.fonts.ready.then(again);
    window.addEventListener("scroll", run, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", out);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      moved.disconnect();
      swapped.disconnect();
      window.removeEventListener("scroll", run);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", out);
    };
  }, []);

  return <canvas ref={ref} className="backdrop" aria-hidden="true" />;
}
