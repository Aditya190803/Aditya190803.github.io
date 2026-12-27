import { CATEGORIES, parseCSV, parsePdfLines, recurring, toCSV } from "./analyse.js";
import { labelOf, layout, monthOf } from "./layout.js";
import { sampleCSV } from "./sample.js";

const $ = (s) => document.querySelector(s);
const inr = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const monthName = (ym, year) => new Date(`${ym}-01T12:00:00`).toLocaleDateString("en-IN", { month: "long", ...(year && { year: "numeric" }) });
const shortMonth = (ym) => new Date(`${ym}-01T12:00:00`).toLocaleDateString("en-IN", { month: "short" }).slice(0, 3);
const day = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const ordinal = (d) => `${d}${d % 10 === 1 && d !== 11 ? "st" : d % 10 === 2 && d !== 12 ? "nd" : d % 10 === 3 && d !== 13 ? "rd" : "th"}`;
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

let rows = [], months = [], ym = "", picked = null, showAll = false;
let gen = 0; // only the latest file read may fill the page

/* Loading a statement */
async function readFile(file) {
  const mine = ++gen;
  status(`Reading ${file.name}…`);
  try {
    if (/\.pdf$/i.test(file.name) || file.type === "application/pdf") {
      const buffer = await file.arrayBuffer();
      if (mine !== gen) return;
      const lines = await pdfLines(buffer, mine);
      if (mine !== gen) return;
      const r = parsePdfLines(lines);
      if (!r.rows.length) throw new Error("No transactions found in that PDF. If it's a scanned image, try the CSV export from your bank instead.");
      const notes = [r.skipped && `skipped ${r.skipped} lines that didn't look like transactions`, r.guessed && `guessed whether ${r.guessed} ${r.guessed === 1 ? "amount was" : "amounts were"} money in or out, so check ${r.guessed === 1 ? "it" : "them"}`].filter(Boolean);
      load(r.rows, `Read ${plural(r.rows.length, "payment")} from ${file.name}${notes.length ? `; ${notes.join(", and ")}` : ""}.`);
    } else {
      const text = await file.text();
      if (mine !== gen) return;
      const r = parseCSV(text);
      if (!r.rows.length) throw new Error(r.error ?? "No transactions found in that file.");
      load(r.rows, `Read ${plural(r.rows.length, "payment")} from ${file.name}${r.skipped ? `, skipped ${plural(r.skipped, "row")}` : ""}.`);
    }
  } catch (err) {
    if (mine === gen) status(err.message || "Couldn't read that file.", true);
  }
}

/**
 * Loads the PDF reader only when a PDF is chosen, then groups text by line. pdf.js is served
 * from this site (vendor/pdfjs), not a CDN, so a statement is only ever handed to code shipped here.
 */
let pdfjs = null;
async function pdfLines(buffer, mine) {
  if (!pdfjs) {
    status("Loading the PDF reader…");
    const base = new URL("./vendor/pdfjs/", import.meta.url);
    try { pdfjs = await import(new URL("pdf.min.mjs", base).href); } catch { throw new Error("Couldn't load the PDF reader. Check your connection, or use a CSV export."); }
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.min.mjs", base).href;
  }
  const task = pdfjs.getDocument({ data: buffer, isEvalSupported: false });
  try {
    return await textLines(await task.promise, mine);
  } finally {
    task.destroy();
  }
}

async function textLines(doc, mine) {
  const lines = [];
  for (let p = 1; p <= doc.numPages; p++) {
    if (mine !== gen) return lines;
    status(`Reading page ${p} of ${doc.numPages}…`);
    const items = (await (await doc.getPage(p)).getTextContent()).items.filter((i) => i.str.trim());
    const rowsByY = new Map();
    for (const it of items) { const y = Math.round(it.transform[5] / 3); if (!rowsByY.has(y)) rowsByY.set(y, []); rowsByY.get(y).push(it); }
    [...rowsByY.entries()].sort((a, b) => b[0] - a[0]).forEach(([, its]) => lines.push(its.sort((a, b) => a.transform[4] - b.transform[4]).map((i) => i.str).join(" ")));
  }
  return lines;
}

function status(text, bad = false) {
  const s = $("#status"); s.textContent = text; s.classList.toggle("bad", bad);
  const busy = Boolean(text) && !bad;
  $("#map").setAttribute("aria-busy", String(busy)); $("#choose").disabled = busy;
}

function load(list, note, own = true) {
  rows = list; picked = null; showAll = false;
  months = [...new Set(rows.map((r) => r.date.slice(0, 7)))].sort();
  ym = months.at(-1);
  status("");
  $("#source").textContent = note;
  $("#q").value = "";
  $("#cat-filter").value = "";
  $("#choose").textContent = own ? "Add another statement" : "Add a statement";
  $("#export").hidden = !own;
  $("#sample").hidden = own;
  render();
}

/* The month, drawn to scale */
const blocks = new Map(); // kept between draws, so blocks slide to their new size

function render() {
  const several = new Set(months.map((m) => m.slice(0, 4))).size > 1;
  $("#months").replaceChildren(...(months.length > 1 ? months : []).map((m) => {
    const b = el("button", null, several ? `${shortMonth(m)} ${m.slice(2, 4)}` : shortMonth(m)); b.type = "button";
    b.setAttribute("aria-label", monthName(m, true));
    b.setAttribute("aria-pressed", String(m === ym));
    b.addEventListener("click", () => { ym = m; showAll = false; render(); $("#months [aria-pressed=true]")?.focus({ preventScroll: true }); });
    return b;
  }));
  const on = $("#months [aria-pressed=true]");
  if (on) $("#months").scrollLeft = on.offsetLeft - $("#months").clientWidth + on.offsetWidth;
  drawMap(); drawRecurring(); drawAll();
}

function drawMap() {
  const box = $("#map"), W = box.clientWidth, H = box.clientHeight;
  if (!rows.length || !W || !H) return;
  const month = monthOf(rows, ym), groups = layout(month, W, H), stacked = W < 700;
  $("#month-h").textContent = month.short
    ? `${monthName(ym)}: ${inr(month.came)} came in, ${inr(month.went)} went out`
    : `${monthName(ym)}: ${inr(month.came)} came in`;

  const all = groups.flatMap((g) => g.blocks.map((b) => ({ ...b, group: g.id })));
  // Keep the same block picked when the month changes; otherwise open on the biggest everyday one.
  const keep = picked && all.find((b) => b.id === picked.id || b.cats.some((c) => picked.cats.includes(c)));
  picked = keep || all.find((b) => b.group === "day") || all[0] || null;

  const seen = new Set();
  for (const b of all) {
    seen.add(b.id);
    let n = blocks.get(b.id);
    if (!n) {
      n = el("button"); n.type = "button"; n.append(el("span"), el("b"));
      n.addEventListener("click", () => { picked = n.data; showAll = false; mark(); drawDetail(); });
      blocks.set(b.id, n);
    }
    n.data = b;
    const w = Math.max(0, b.w - (b.x + b.w > W - 1 ? 0 : 3)), h = Math.max(0, b.h - (b.y + b.h > H - 1 ? 0 : 3));
    const amount = inr(b.value), side = stacked ? 24 : 56, large = !stacked ? w > 260 && h > 240 : w > 170 && h > 110;
    const size = Math.floor(Math.min((w - side) / (amount.length * 0.58), h * (large ? 0.24 : 0.3), large ? (stacked ? 38 : 68) : stacked ? 17 : 24));
    const small = w < 150 || h < 76, one = h < 50 && h >= 20 && w > 130;
    const none = !one && (w < 62 || h < 46);
    n.className = `block ${b.group}${large ? " lg" : small ? (w < 150 ? " xs" : " sm") : ""}${one ? " one" : ""}${none ? " none" : ""}`;
    n.style.cssText = `left:${b.x}px;top:${b.y}px;width:${w}px;height:${h}px`;
    n.children[0].textContent = w < 110 ? b.brief : b.name;
    n.children[1].textContent = amount;
    n.children[1].style.fontSize = `${Math.max(13, one ? Math.min(size, 15) : size)}px`;
    n.title = none ? `${b.name}, ${amount}` : "";
    n.setAttribute("aria-label", `${b.name}, ${amount}. Show what is inside`);
    box.append(n);
  }
  for (const [id, n] of blocks) if (!seen.has(id)) { n.remove(); blocks.delete(id); }

  // Names sit above their columns while they fit; otherwise they become a small key.
  const keys = $("#keys"), wrap = stacked || groups.some((g) => g.w < 215);
  keys.classList.toggle("wrap", wrap);
  keys.replaceChildren(...groups.map((g) => { const li = el("li"); li.append(el("i", g.id), `${g.name}, ${inr(g.total)}`); if (!wrap) li.style.left = `${g.x}px`; return li; }));
  mark(); drawDetail();
}
const mark = () => blocks.forEach((n) => n.setAttribute("aria-pressed", String(n.data.id === picked?.id)));

/* What is inside the picked block */
function mover(r) {
  const s = el("select", "move"); s.setAttribute("aria-label", `Category for ${r.merchant} on ${day(r.date)}`);
  CATEGORIES.forEach((c) => s.append(new Option(labelOf(c), c, c === r.category, c === r.category)));
  s.addEventListener("change", () => {
    // Every payment to that merchant follows, which is what people expect.
    const from = r.category;
    rows.forEach((x) => { if (x.merchant === r.merchant && x.category === from) x.category = s.value; });
    render();
  });
  return s;
}
function payment(r, full) {
  const li = el("li"), who = el("div", "who", r.merchant);
  if (full) who.append(el("small", null, r.narration));
  who.append(el("br"), mover(r));
  li.append(el("span", "date", day(r.date)), who, el("span", "amt", r.credit ? `+${inr(r.credit)}` : inr(r.debit)));
  return li;
}
function drawDetail() {
  const h = $("#detail-h"), sub = $("#detail-sub"), out = $("#detail-rows");
  $("#detail .more")?.remove();
  if (!picked) { h.textContent = "Nothing in this month"; sub.textContent = ""; out.replaceChildren(); return; }
  if (picked.id === "left") {
    h.textContent = "Left over, month by month";
    const put = rows.filter((r) => r.date.startsWith(ym) && picked.cats.includes(r.category)).reduce((t, r) => t + r.debit, 0);
    sub.textContent = `What came in, less everything that went out.${put ? ` The block also holds ${inr(put)} you invested.` : ""}`;
    out.replaceChildren(...[...months].reverse().map((m) => {
      const x = monthOf(rows, m), li = el("li");
      li.append(el("span", "date", shortMonth(m)), el("span", "who", x.short ? "Spent more than came in" : `${inr(x.went)} of ${inr(x.came)} went out`), el("span", "amt", x.short ? `−${inr(x.short)}` : inr(x.came - x.went)));
      return li;
    }));
    return;
  }
  const list = rows.filter((r) => r.debit > 0 && r.date.startsWith(ym) && picked.cats.includes(r.category)).sort((a, b) => b.date.localeCompare(a.date));
  h.textContent = `${picked.name}, ${plural(list.length, "payment")}`;
  sub.textContent = "Press any block to see what is inside it.";
  out.replaceChildren(...(showAll ? list : list.slice(0, 6)).map((r) => payment(r)));
  if (!showAll && list.length > 6) {
    const b = el("button", "more", `Show all ${list.length}`); b.type = "button";
    b.addEventListener("click", () => { showAll = true; drawDetail(); $("#detail-rows li:nth-child(7) select")?.focus(); });
    out.after(b);
  }
}

function drawRecurring() {
  const rec = recurring(rows);
  $("#rec-sub").textContent = rec.length ? "Found by matching the same payee and amount." : "";
  $("#recurring").replaceChildren(...(rec.length ? rec.map((r) => {
    const li = el("li"); li.append(el("span", "who", r.category === "Rent" ? "Rent" : r.name), el("small", null, `on the ${ordinal(r.day)}`), el("span", "amt", `${inr(r.yearly)} a year`)); return li;
  }) : [el("li", "empty", months.length < 3 ? "Add a statement of three months or more to find these." : "No payment repeats at the same amount.")]));
}

/* Every payment, with search */
function drawAll() {
  $("#all-n").textContent = String(rows.length);
  if (!$("#all").open) return;
  const q = $("#q").value.trim().toLowerCase(), cat = $("#cat-filter").value;
  const list = rows.filter((r) => (!cat || r.category === cat) && (!q || `${r.merchant} ${r.narration}`.toLowerCase().includes(q))).sort((a, b) => b.date.localeCompare(a.date));
  $("#all-rows").replaceChildren(...(list.length ? list.slice(0, 200).map((r) => payment(r, true)) : [el("li", "empty", "No payment matches that.")]));
  $("#all-count").textContent = `${plural(list.length, "payment")}${list.length > 200 ? ", showing the newest 200" : ""}. Changing a category changes it for every payment to that merchant.`;
}

/* Wiring */
CATEGORIES.forEach((c) => $("#cat-filter").append(new Option(labelOf(c), c)));
const file = $("#file"), dropping = $("#dropping");
const showSample = () => { gen++; const r = parseCSV(sampleCSV()); load(r.rows, `Sample statement, ${r.rows.length} payments, all made up.`, false); };
$("#choose").addEventListener("click", () => file.click());
file.addEventListener("change", () => { if (file.files[0]) readFile(file.files[0]); file.value = ""; });
$("#sample").addEventListener("click", () => { showSample(); $("#month").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
// A statement can be dropped anywhere on the page.
let over = 0;
const hasFile = (e) => [...(e.dataTransfer?.types ?? [])].includes("Files");
addEventListener("dragenter", (e) => { if (hasFile(e)) { over++; dropping.hidden = false; } });
addEventListener("dragover", (e) => { if (hasFile(e)) e.preventDefault(); });
addEventListener("dragleave", (e) => { if (hasFile(e) && --over <= 0) { over = 0; dropping.hidden = true; } });
addEventListener("drop", (e) => { if (!hasFile(e)) return; e.preventDefault(); over = 0; dropping.hidden = true; const f = e.dataTransfer.files[0]; if (f) readFile(f); });
$("#q").addEventListener("input", drawAll);
$("#cat-filter").addEventListener("change", drawAll);
$("#all").addEventListener("toggle", drawAll);
$("#export").addEventListener("click", () => {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([toCSV(rows)], { type: "text/csv" })), download: "kosh-payments.csv" });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$("#theme").addEventListener("click", () => {
  const root = document.documentElement, dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("kosh-theme", root.dataset.theme); } catch {}
});
let width = 0;
new ResizeObserver(() => { const w = $("#map").clientWidth; if (w !== width) { width = w; drawMap(); } }).observe($("#map"));
showSample();
