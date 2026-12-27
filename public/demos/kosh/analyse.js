// Statement parsing and analysis for the Kosh demo. Pure functions: no DOM, no network.

export const CATEGORIES = ["Income", "Food & dining", "Groceries", "Transport", "Shopping", "Bills & utilities", "Rent", "Subscriptions", "EMI & loans", "Investments", "Health", "Cash", "Transfers", "Other"];

const RULES = [
  ["Income", /salary|sal cr|payroll|interest credit|int\.? ?pd|refund/i],
  ["Subscriptions", /netflix|spotify|hotstar|prime video|youtube|apple\.com|google play|icloud/i],
  ["Food & dining", /swiggy|zomato|restaurant|cafe|caf[eé]|dominos|pizza|starbucks|eatsure|chai|bakery/i],
  ["Groceries", /bigbasket|blinkit|zepto|dmart|grocer|instamart|kirana|supermarket|nature'?s basket/i],
  ["Transport", /uber|ola\b|olacabs|rapido|irctc|metro|fastag|petrol|fuel|hpcl|bpcl|indian oil|redbus|indigo|air india/i],
  ["Shopping", /amazon|flipkart|myntra|ajio|nykaa|meesho|decathlon|croma|reliance digital|ikea/i],
  ["Bills & utilities", /electricity|adani|tata power|mseb|bescom|airtel|jio|vodafone|\bvi\b|broadband|act fibernet|mahanagar gas|piped gas|water bill|bbps|recharge/i],
  ["Rent", /\brent\b|nobroker|house rent|landlord/i],
  ["EMI & loans", /\bemi\b|loan|bajaj fin|home loan|credit card payment|cc payment/i],
  ["Investments", /\bsip\b|mutual fund|zerodha|groww|upstox|kuvera|coin by|nps|ppf|recurring deposit|\brd\b|fixed deposit/i],
  ["Health", /pharmacy|apollo|medplus|1mg|netmeds|hospital|clinic|diagnostic|practo|dental/i],
  ["Cash", /\batm\b|cash wdl|cash withdrawal|nwd/i],
];

/** Pulls a readable merchant name out of a bank narration such as "UPI/312345678901/SWIGGY/swiggy@icici/Food". */
export function merchantOf(narration) {
  const n = narration.replace(/\s+/g, " ").trim();
  const upi = /^UPI[-\/](?:DR[-\/]|CR[-\/])?\d{6,}[-\/]([^\/\-@]+)/i.exec(n) || /^UPI[-\/]([^\/\-@\d][^\/\-@]*)/i.exec(n);
  if (upi) return tidy(upi[1]);
  const pos = /^(?:POS|ECOM|VPS|IPS|PCD)[\s\/\-]*(?:[\dX]+[\s\/\-]+)?([A-Za-z][A-Za-z .&'*]+)/i.exec(n);
  if (pos) return tidy(pos[1]);
  const neft = /^(?:NEFT|IMPS|RTGS)[\s\/\-]+(?:[A-Z0-9]+[\s\/\-]+)?([A-Za-z][A-Za-z .&]+)/i.exec(n);
  if (neft) return tidy(neft[1]);
  const ach = /^(?:N?ACH|BBPS|SI|ECS)[\s\/\-]+(?:DR[\s\/\-]+)?([A-Za-z][A-Za-z .&]+)/i.exec(n);
  if (ach) return tidy(ach[1]);
  if (/atm|cash wdl|nwd/i.test(n)) return "ATM withdrawal";
  return tidy(n.split(/[\/\-]/)[0]);
}
const tidy = (s) => s.toLowerCase().replace(/\*/g, " ").replace(/\b(pvt|ltd|private|limited|india|in)\b\.?/gi, "").replace(/\s+/g, " ").trim().replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 32) || "Unknown";

export function categorise(tx) {
  const text = `${tx.narration} ${tx.merchant ?? ""}`;
  if (tx.credit > 0 && !/refund/i.test(text)) {
    for (const [cat, re] of RULES) if (cat === "Income" && re.test(text)) return cat;
    return /upi|neft|imps|rtgs/i.test(text) ? "Transfers" : "Income";
  }
  for (const [cat, re] of RULES) if (cat !== "Income" && re.test(text)) return cat;
  if (/^(UPI|NEFT|IMPS|RTGS)/i.test(tx.narration)) return "Transfers";
  return "Other";
}

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
/** Reads Indian bank date formats (dd/mm/yyyy, dd-mm-yy, 05 Jan 2026, 2026-01-05) as YYYY-MM-DD. */
export function parseDate(s) {
  s = String(s).trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/.exec(s);
  if (m) { const y = m[3].length === 2 ? `20${m[3]}` : m[3]; return `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; }
  m = /^(\d{1,2})[\s\-]([A-Za-z]{3})[a-z]*[\s\-,]+(\d{2,4})$/.exec(s);
  if (m && MONTHS[m[2].toLowerCase()]) { const y = m[3].length === 2 ? `20${m[3]}` : m[3]; return `${y}-${String(MONTHS[m[2].toLowerCase()]).padStart(2, "0")}-${m[1].padStart(2, "0")}`; }
  return null;
}
const money = (s) => { const v = parseFloat(String(s ?? "").replace(/[₹,\s]|Rs\.?|INR|Cr|Dr/gi, "")); return Number.isFinite(v) ? Math.abs(v) : 0; };

/** Splits CSV text into records, keeping line breaks that sit inside quoted fields. */
export function splitRecords(text) {
  const out = []; let cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') q = !q;
    if (!q && (c === "\n" || c === "\r")) { if (c === "\r" && text[i + 1] === "\n") i++; out.push(cur); cur = ""; continue; }
    cur += c;
  }
  out.push(cur); return out;
}

/** Splits one CSV line, honouring quotes. */
export function splitCSV(line) {
  const out = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true; else if (c === ",") { out.push(cur); cur = ""; } else cur += c;
  }
  out.push(cur); return out.map((x) => x.trim());
}

/**
 * Reads a bank CSV export. Finds the header row by looking for date, narration and amount columns,
 * so the bank's preamble lines are skipped. Handles separate debit/credit columns or one signed amount.
 */
export function parseCSV(text) {
  const lines = splitRecords(text).filter((l) => l.trim());
  const find = (cells, res) => cells.findIndex((c) => res.some((r) => r.test(c)));
  let h = -1, cols;
  for (let i = 0; i < Math.min(lines.length, 40); i++) {
    const cells = splitCSV(lines[i]).map((c) => c.toLowerCase());
    const date = find(cells, [/^(txn |transaction |value )?date$/, /^date/]);
    const narr = find(cells, [/narration|description|particulars|remarks|details/]);
    const debit = find(cells, [/debit|withdrawal|dr\b/]);
    const credit = find(cells, [/credit|deposit|cr\b/]);
    const amount = find(cells, [/^amount/]);
    if (date !== -1 && narr !== -1 && (amount !== -1 || (debit !== -1 && credit !== -1))) { h = i; cols = { date, narr, debit, credit, amount }; break; }
  }
  if (h === -1) return { rows: [], skipped: lines.length, error: "Couldn't find columns for date, description and amount." };
  const rows = []; let skipped = 0;
  for (const line of lines.slice(h + 1)) {
    const c = splitCSV(line);
    const date = parseDate(c[cols.date]);
    if (!date) { skipped++; continue; }
    let debit = 0, credit = 0;
    if (cols.debit !== -1 && cols.credit !== -1) { debit = money(c[cols.debit]); credit = money(c[cols.credit]); }
    else {
      const raw = String(c[cols.amount]); const v = money(raw);
      // "₹ -500.00" is a debit: read the sign after any currency mark.
      const bare = raw.trim().replace(/^(?:₹|rs\.?|inr|\$)\s*/i, "");
      if (/^-|^\(\s*[\d,.]+\s*\)$|^dr\b|dr\.?\s*$/i.test(bare)) debit = v; else credit = v;
    }
    if (!debit && !credit) { skipped++; continue; }
    rows.push(enrich({ date, narration: c[cols.narr] ?? "", debit, credit }));
  }
  return { rows, skipped };
}

/**
 * Reads text lines taken from a PDF statement. A transaction line starts with a date and ends with
 * amounts; the last amount is the running balance, and the change in balance says debit or credit.
 */
export function parsePdfLines(lines) {
  const rows = []; let skipped = 0, guessed = 0, prevBal = null;
  const dateRe = /^(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}|\d{1,2}[\s\-][A-Za-z]{3}[a-z]*[\s\-,]+\d{2,4})\s+/;
  const amtRe = /(\d{1,3}(?:,\d{2,3})*(?:\.\d{2})|\d+\.\d{2})(?:\s*(Cr|Dr))?/gi;
  // The running balance only tells money in from money out when read oldest first, so flip newest-first statements.
  const dates = lines.map((l) => dateRe.exec(l.replace(/\s+/g, " ").trim())).filter(Boolean).map((m) => parseDate(m[1])).filter(Boolean);
  if (dates.length > 1 && dates[0] > dates.at(-1)) lines = [...lines].reverse();
  // With every row on one day and no opening balance, the order is unknown, so the balance can't say which way money moved.
  const firstTx = lines.findIndex((l) => dateRe.test(l.replace(/\s+/g, " ").trim()));
  const opening = lines.slice(0, Math.max(0, firstTx)).some((l) => /opening balance/i.test(l));
  const orderKnown = opening || (dates.length > 1 && dates[0] !== dates.at(-1));
  for (const raw of lines) {
    const line = raw.replace(/\s+/g, " ").trim();
    const dm = dateRe.exec(line);
    if (!dm) { if (/opening balance/i.test(line)) { const a = [...line.matchAll(amtRe)].pop(); if (a) prevBal = money(a[1]); } continue; }
    const date = parseDate(dm[1]);
    const amounts = [...line.matchAll(amtRe)];
    if (!date || amounts.length < 2) { skipped++; continue; }
    const bal = money(amounts.at(-1)[1]);
    // The amount is the column right before the balance, or one of two debit/credit columns where the other is 0.00.
    // Numbers earlier in the line belong to the narration and are never used.
    // Two columns only when the two amounts sit side by side; a 0.00 inside the description doesn't count.
    const between = amounts.length > 2 ? line.slice(amounts.at(-3).index + amounts.at(-3)[0].length, amounts.at(-2).index) : "x";
    const twoCols = !between.trim() && (money(amounts.at(-2)[1]) === 0 || money(amounts.at(-3)[1]) === 0);
    const cands = (twoCols ? [amounts.at(-3), amounts.at(-2)] : [amounts.at(-2)]).filter((a) => money(a[1]) > 0);
    if (!cands.length) { skipped++; continue; }
    const fits = orderKnown && prevBal !== null ? cands.filter((a) => Math.abs(Math.abs(prevBal - bal) - money(a[1])) < 0.01) : [];
    const pick = fits.at(-1) ?? cands.at(-1);
    const amt = money(pick[1]);
    let narration = line.slice(dm[0].length, amounts.at(twoCols ? -3 : -2).index).replace(/\s+\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\s*/, " ").trim();
    let debit = 0, credit = 0;
    if (/cr$/i.test(pick[0])) credit = amt;
    else if (/dr$/i.test(pick[0])) debit = amt;
    else if (fits.length) { if (bal < prevBal) debit = amt; else credit = amt; }
    else if (twoCols && pick === amounts.at(-2) && money(amounts.at(-3)[1]) === 0) credit = amt; // "debit 0.00, credit x"
    else if (twoCols && pick === amounts.at(-3) && money(amounts.at(-2)[1]) === 0) debit = amt;  // "debit x, credit 0.00"
    else { guessed++; if (/\b(salary|sal|refund|interest|reversal|cashback|received|credit)\b/i.test(narration)) credit = amt; else debit = amt; }
    prevBal = bal;
    rows.push(enrich({ date, narration, debit, credit, balance: bal }));
  }
  return { rows, skipped, guessed };
}

let seq = 0;
function enrich(tx) { const merchant = merchantOf(tx.narration); const t = { id: `t${++seq}`, ...tx, merchant }; t.category = categorise(t); return t; }

/** Totals, months, categories, top merchants and the biggest spends. */
export function summarise(rows) {
  const income = rows.filter((r) => r.category === "Income").reduce((s, r) => s + r.credit, 0);
  const inflow = rows.reduce((s, r) => s + r.credit, 0);
  const spend = rows.filter((r) => r.debit > 0 && !["Investments", "Transfers"].includes(r.category)).reduce((s, r) => s + r.debit, 0);
  const outflow = rows.reduce((s, r) => s + r.debit, 0);
  const invested = rows.filter((r) => r.category === "Investments").reduce((s, r) => s + r.debit, 0);
  const months = {};
  for (const r of rows) { const k = r.date.slice(0, 7); months[k] ??= { in: 0, out: 0 }; months[k].in += r.credit; months[k].out += r.debit; }
  const byCat = {};
  for (const r of rows) if (r.debit > 0) byCat[r.category] = (byCat[r.category] ?? 0) + r.debit;
  const byMerchant = {};
  for (const r of rows) if (r.debit > 0 && !["Transfers", "Cash", "Investments", "Rent", "EMI & loans"].includes(r.category)) { byMerchant[r.merchant] ??= { total: 0, count: 0 }; byMerchant[r.merchant].total += r.debit; byMerchant[r.merchant].count++; }
  return {
    inflow, outflow, income, spend, invested,
    savingsRate: income > 0 ? Math.round(((income - spend) / income) * 100) : null,
    months: Object.entries(months).sort(([a], [b]) => a.localeCompare(b)).map(([month, v]) => ({ month, ...v })),
    categories: Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([name, total]) => ({ name, total })),
    merchants: Object.entries(byMerchant).sort((a, b) => b[1].total - a[1].total).slice(0, 8).map(([name, v]) => ({ name, ...v })),
    biggest: rows.filter((r) => r.debit > 0).sort((a, b) => b.debit - a.debit).slice(0, 5),
  };
}

/** Payments to the same merchant in at least 3 different months for roughly the same amount. */
export function recurring(rows) {
  const groups = {};
  for (const r of rows) if (r.debit > 0 && r.category !== "Transfers") (groups[r.merchant] ??= []).push(r);
  const out = [];
  for (const [name, list] of Object.entries(groups)) {
    const months = new Set(list.map((r) => r.date.slice(0, 7)));
    if (months.size < 3) continue;
    const amounts = list.map((r) => r.debit).sort((a, b) => a - b);
    const median = amounts[Math.floor(amounts.length / 2)];
    const near = list.filter((r) => Math.abs(r.debit - median) <= median * 0.1);
    if (near.length / list.length < 0.75) continue;
    const nearMonths = new Set(near.map((r) => r.date.slice(0, 7)));
    if (nearMonths.size < 3) continue;
    const day = Math.round(near.reduce((s, r) => s + Number(r.date.slice(8)), 0) / near.length);
    // A merchant paid twice a month costs twice the median, so scale by payments per month.
    // A one-off bigger payment to the same merchant isn't part of the subscription, so leave it out.
    const monthly = Math.round(median * (near.length / nearMonths.size));
    out.push({ name, amount: monthly, months: nearMonths.size, day, category: list[0].category, yearly: monthly * 12 });
  }
  return out.sort((a, b) => b.amount - a.amount);
}

/** CSV of the categorised transactions, for the export button. */
export function toCSV(rows) {
  const q = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  // Text from a statement could start with = + - @, which spreadsheets run as a formula; a leading ' keeps it text.
  const text = (v) => q(/^[=+\-@\t\r]/.test(String(v ?? "")) ? `'${v}` : v);
  return ["Date,Description,Merchant,Category,Debit,Credit", ...rows.map((r) => [q(r.date), text(r.narration), text(r.merchant), text(r.category), q(r.debit || ""), q(r.credit || "")].join(","))].join("\n");
}
