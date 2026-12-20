import { CATEGORIES, parseCSV, parsePdfLines, recurring, summarise, toCSV } from "./analyse.js";
import { sampleCSV } from "./sample.js";

const $ = (s) => document.querySelector(s);
const inr = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
const short = (n) => n >= 1e5 ? `₹${(n / 1e5).toFixed(n >= 1e6 ? 0 : 1)}L` : n >= 1e3 ? `₹${Math.round(n / 1e3)}k` : `₹${Math.round(n)}`;
const monthName = (ym, style = "short") => new Date(`${ym}-01T12:00:00`).toLocaleDateString("en-IN", { month: style, year: style === "long" ? "numeric" : undefined });
const dayLabel = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const COLORS = { Income: "#2f9e6b", "Food & dining": "#ff8a5b", Groceries: "#9ad36a", Transport: "#5aa9e6", Shopping: "#c77dff", "Bills & utilities": "#f2c14e", Rent: "#111111", Subscriptions: "#ef476f", "EMI & loans": "#8d6e63", Investments: "#2bb3a3", Health: "#e56b9f", Cash: "#9e9e9e", Transfers: "#b0bec5", Other: "#cfd8dc" };

let rows = [], readNote = "", gen = 0; // gen: only the latest file read may fill the dashboard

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
      load(r.rows, `Read ${r.rows.length} transactions from ${file.name}${notes.length ? `; ${notes.join(", and ")}` : ""}.`);
    } else {
      const text = await file.text();
      if (mine !== gen) return;
      const r = parseCSV(text);
      if (!r.rows.length) throw new Error(r.error ?? "No transactions found in that file.");
      load(r.rows, `Read ${r.rows.length} transactions from ${file.name}${r.skipped ? `, skipped ${r.skipped} rows` : ""}.`);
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

function status(text, bad = false) { const s = $("#status"); s.textContent = text; s.classList.toggle("bad", bad); }

function load(list, note) {
  rows = list; readNote = note;
  $("#intro").hidden = true; $("#dash").hidden = false; $("#top-actions").hidden = false;
  const cf = $("#cat-filter"); cf.length = 1;
  CATEGORIES.forEach((c) => cf.append(new Option(c, c)));
  render();
  $("#dash").scrollIntoView({ block: "start" });
}

/* Dashboard */
function render() {
  const s = summarise(rows), rec = recurring(rows);
  const first = rows.reduce((m, r) => (r.date < m ? r.date : m), "9999"), last = rows.reduce((m, r) => (r.date > m ? r.date : m), "0000");
  $("#period").textContent = `${dayLabel(first)} ${first.slice(0, 4)} to ${dayLabel(last)} ${last.slice(0, 4)} · ${s.months.length} months`;
  const top = s.categories.find((c) => !["Transfers", "Investments"].includes(c.name));
  $("#headline").textContent = s.savingsRate != null ? `You kept ${s.savingsRate}% of what you earned. ${top ? `${top.name} took the most.` : ""}` : `You spent ${inr(s.spend)}.`;
  $("#read-note").textContent = readNote;

  const kpis = [["Money in", inr(s.inflow), s.income ? `${inr(s.income)} of it income` : ""], ["Spent", inr(s.spend), `About ${inr(s.spend / Math.max(1, s.months.length))} a month`], ["Invested", inr(s.invested), "SIPs, stocks and deposits"], ["Kept", s.savingsRate != null ? `${s.savingsRate}%` : "–", "of income, after spending"]];
  $("#kpis").replaceChildren(...kpis.map(([k, v, sub], i) => { const d = el("div", `kpi${i === 3 ? " accent" : ""}`); d.append(el("span", "k", k), el("b", null, v), el("small", null, sub)); return d; }));

  drawChart(s.months);

  const spendCats = s.categories.filter((c) => c.name !== "Transfers");
  const max = spendCats[0]?.total || 1;
  $("#cats").replaceChildren(...spendCats.map((c) => {
    const li = el("li"); const b = el("button", "bar-row"); b.type = "button";
    b.setAttribute("aria-label", `${c.name}, ${inr(c.total)}. Show these transactions`);
    const fill = el("span", "fill"); fill.style.width = `${(c.total / max) * 100}%`; fill.style.background = COLORS[c.name];
    b.append(el("span", "name", c.name), el("span", "amt", inr(c.total)), el("span", "track"));
    b.lastChild.append(fill);
    b.addEventListener("click", () => { $("#cat-filter").value = c.name; drawTable(); $(".tx").scrollIntoView({ behavior: "smooth" }); });
    li.append(b); return li;
  }));

  const yearly = rec.reduce((t, r) => t + r.yearly, 0);
  $("#rec-sum").textContent = rec.length ? `${rec.length} found, about ${inr(yearly)} a year.` : "No repeating payments found.";
  $("#recurring").replaceChildren(...rec.map((r) => line(r.name, `${inr(r.amount)} a month`, `around the ${ordinal(r.day)}, ${r.months} months · ${r.category}`)));
  $("#merchants").replaceChildren(...s.merchants.map((m) => line(m.name, inr(m.total), `${m.count} payment${m.count > 1 ? "s" : ""}`)));
  $("#biggest").replaceChildren(...s.biggest.map((r) => line(r.merchant, inr(r.debit), `${dayLabel(r.date)} · ${r.category}`)));
  drawTable();
}
const ordinal = (d) => `${d}${d % 10 === 1 && d !== 11 ? "st" : d % 10 === 2 && d !== 12 ? "nd" : d % 10 === 3 && d !== 13 ? "rd" : "th"}`;
function line(name, value, sub) { const li = el("li"); const a = el("div"); a.append(el("b", null, name), el("small", null, sub)); li.append(a, el("span", "v", value)); return li; }

function drawChart(months) {
  const box = $("#chart");
  const max = Math.max(...months.flatMap((m) => [m.in, m.out]), 1);
  box.replaceChildren(...months.map((m) => {
    const col = el("div", "col");
    col.setAttribute("aria-label", `${monthName(m.month, "long")}: in ${inr(m.in)}, out ${inr(m.out)}`);
    col.setAttribute("role", "img");
    const pair = el("div", "pair");
    const i = el("span", "b in"), o = el("span", "b out");
    i.style.height = `${(m.in / max) * 100}%`; o.style.height = `${(m.out / max) * 100}%`;
    i.dataset.v = short(m.in); o.dataset.v = short(m.out);
    pair.append(i, o);
    col.append(pair, el("span", "m", monthName(m.month)));
    return col;
  }));
}

function drawTable() {
  const q = $("#q").value.trim().toLowerCase(), cat = $("#cat-filter").value;
  const list = rows.filter((r) => (!cat || r.category === cat) && (!q || `${r.merchant} ${r.narration}`.toLowerCase().includes(q))).sort((a, b) => b.date.localeCompare(a.date));
  const shown = list.slice(0, 200);
  $("#rows").replaceChildren(...shown.map((r) => {
    const tr = el("tr");
    const d = el("td", "date", dayLabel(r.date));
    const m = el("td"); m.append(el("b", null, r.merchant), el("small", null, r.narration));
    const c = el("td"); const sel = el("select", "cat"); sel.setAttribute("aria-label", `Category for ${r.merchant} on ${dayLabel(r.date)}`);
    CATEGORIES.forEach((x) => sel.append(new Option(x, x))); sel.value = r.category;
    sel.style.setProperty("--c", COLORS[r.category]);
    sel.addEventListener("change", () => {
      // Re-sort every transaction from this merchant, which is what people expect.
      const from = r.category;
      rows.forEach((x) => { if (x.merchant === r.merchant && x.category === from) x.category = sel.value; });
      render();
    });
    c.append(sel);
    const a = el("td", `num ${r.credit ? "credit" : ""}`, r.credit ? `+${inr(r.credit)}` : inr(r.debit));
    tr.append(d, m, c, a); return tr;
  }));
  $("#tx-count").textContent = `${list.length} transaction${list.length === 1 ? "" : "s"}${list.length > shown.length ? `, showing the newest ${shown.length}` : ""}. Changing a category changes it for every payment to that merchant.`;
}

/* Wiring */
const drop = $("#drop"), file = $("#file");
$("#choose").addEventListener("click", () => file.click());
file.addEventListener("change", () => file.files[0] && readFile(file.files[0]));
["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", (e) => { const f = e.dataTransfer?.files?.[0]; if (f) readFile(f); });
$("#sample").addEventListener("click", () => { gen++; const r = parseCSV(sampleCSV()); load(r.rows, `Showing a made-up sample statement, ${r.rows.length} transactions.`); });
$("#q").addEventListener("input", drawTable);
$("#cat-filter").addEventListener("change", drawTable);
$("#reset").addEventListener("click", () => { gen++; rows = []; file.value = ""; status(""); $("#dash").hidden = true; $("#intro").hidden = false; $("#top-actions").hidden = true; window.scrollTo(0, 0); });
$("#export").addEventListener("click", () => {
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([toCSV(rows)], { type: "text/csv" })), download: "kosh-transactions.csv" });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
