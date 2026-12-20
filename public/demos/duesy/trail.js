// Scroll-drawn trail: a line down the right margin that draws itself as you scroll,
// like an invoice moving from sent to paid. Purely decorative.

/** Path down a strip `w` wide and `h` tall, swinging gently every `step` pixels. */
export function trailPath(h, w, step = 520) {
  const right = w * 0.72, left = w * 0.28;
  let d = `M${right} 0`, y = 0, onRight = true;
  while (y < h) {
    const next = Math.min(y + step, h), x = onRight ? left : right;
    const mid = (y + next) / 2;
    d += ` C${onRight ? right : left} ${mid} ${x} ${mid} ${x} ${next}`;
    y = next; onRight = !onRight;
  }
  return d;
}

export function startTrail() {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "trail");
  svg.setAttribute("aria-hidden", "true");
  const mk = (cls) => { const p = document.createElementNS(NS, "path"); p.setAttribute("class", cls); svg.append(p); return p; };
  const track = mk("trail-track"), under = mk("trail-under"), line = mk("trail-line");
  const head = document.createElementNS(NS, "circle"); head.setAttribute("class", "trail-head"); head.setAttribute("r", "5"); svg.append(head);
  document.body.append(svg);

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let len = 0, queued = false;
  // Measure the page without the trail, so a shorter page (say, a closed FAQ answer) shrinks it again.
  const pageHeight = () => { svg.style.height = "0px"; return document.documentElement.scrollHeight; };
  function layout() {
    const h = pageHeight(), w = svg.clientWidth || 64;
    svg.style.height = `${h}px`;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const d = trailPath(h, w);
    [track, under, line].forEach((p) => p.setAttribute("d", d));
    len = line.getTotalLength ? line.getTotalLength() : h;
    [under, line].forEach((p) => p.style.strokeDasharray = `${len}`);
    draw();
  }
  function draw() {
    queued = false;
    const h = parseFloat(svg.style.height) || document.documentElement.scrollHeight;
    // The drawn end sits a little below the middle of the screen, so it leads the reader down the page.
    const p = still ? 1 : Math.min(1, Math.max(0, (scrollY + innerHeight * 0.6) / h));
    [under, line].forEach((el) => el.style.strokeDashoffset = `${len * (1 - p)}`);
    if (line.getPointAtLength) { const pt = line.getPointAtLength(len * p); head.setAttribute("cx", pt.x); head.setAttribute("cy", pt.y); }
  }
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(layout).observe(document.body); else addEventListener("resize", layout);
  layout();
}
