// Scroll-drawn background: an invoice's route from "sent" to "paid", drawn across the
// screen as you read down the page. It sits behind the content and never takes taps.

const R = (n) => Math.round(n * 10) / 10;

/** The route across a w by h screen: in from the top right, one wide S, ending at the "paid" stop. */
export function routePath(w, h) {
  return [
    `M${R(w * 0.96)} ${R(-h * 0.04)}`,
    `C${R(w * 0.96)} ${R(h * 0.22)} ${R(w * 0.04)} ${R(h * 0.14)} ${R(w * 0.07)} ${R(h * 0.42)}`,
    `C${R(w * 0.1)} ${R(h * 0.68)} ${R(w * 0.9)} ${R(h * 0.5)} ${R(w * 0.88)} ${R(h * 0.76)}`,
    `C${R(w * 0.87)} ${R(h * 0.86)} ${R(w * 0.76)} ${R(h * 0.9)} ${R(w * 0.66)} ${R(h * 0.9)}`,
  ].join(" ");
}

/** How far down the page the reader is, from 0 at the top to 1 at the bottom. */
export function scrollProgress(top, pageHeight, viewHeight) {
  const room = pageHeight - viewHeight;
  if (room <= 0) return 1;
  return Math.min(1, Math.max(0, top / room));
}

/** Where along the route each stop sits, as a share of its length. The last one is "paid". */
export const STOPS = [0.3, 0.6, 1];

export function startTrail() {
  const NS = "http://www.w3.org/2000/svg";
  const wrap = document.createElement("div");
  wrap.className = "route";
  wrap.setAttribute("aria-hidden", "true");
  const svg = document.createElementNS(NS, "svg");
  const mk = (tag, cls) => { const n = document.createElementNS(NS, tag); n.setAttribute("class", cls); svg.append(n); return n; };
  const track = mk("path", "route-track"), line = mk("path", "route-line");
  const stops = STOPS.map((_, i) => mk("circle", i === STOPS.length - 1 ? "route-stop route-end" : "route-stop"));
  const tick = mk("path", "route-tick");
  const head = mk("circle", "route-head");
  wrap.append(svg);
  document.body.prepend(wrap);

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let len = 0, queued = false;

  function layout() {
    const w = document.documentElement.clientWidth, h = wrap.clientHeight || innerHeight;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const d = routePath(w, h);
    track.setAttribute("d", d); line.setAttribute("d", d);
    len = line.getTotalLength();
    line.style.strokeDasharray = `${len} ${len}`;
    stops.forEach((c, i) => {
      const pt = line.getPointAtLength(len * STOPS[i]);
      c.setAttribute("cx", R(pt.x)); c.setAttribute("cy", R(pt.y));
      c.setAttribute("r", i === stops.length - 1 ? 13 : 6);
    });
    const end = line.getPointAtLength(len);
    tick.setAttribute("d", `M${R(end.x - 5)} ${R(end.y)} l3.5 3.5 l6.5 -7`);
    head.setAttribute("r", 5);
    draw();
  }

  function draw() {
    queued = false;
    const p = still ? 1 : scrollProgress(scrollY, document.documentElement.scrollHeight, innerHeight);
    line.style.strokeDashoffset = `${len * (1 - p)}`;
    stops.forEach((c, i) => c.classList.toggle("on", p >= STOPS[i] - 0.001));
    tick.classList.toggle("on", p >= 0.999);
    const pt = line.getPointAtLength(len * p);
    head.setAttribute("cx", R(pt.x)); head.setAttribute("cy", R(pt.y));
    head.classList.toggle("off", p >= 0.999);
  }

  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener("scroll", queue, { passive: true });
  // Opening an FAQ answer changes the page length, so the progress has to be read again.
  document.addEventListener("toggle", queue, true);
  addEventListener("resize", layout);
  layout();
}
