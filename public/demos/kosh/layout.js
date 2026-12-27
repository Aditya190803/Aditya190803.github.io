// Turns one month of transactions into blocks drawn to scale. Pure functions: no DOM.

/** What each category is called on the page. */
export const LABEL = { "Food & dining": "Food and dining", "Bills & utilities": "Bills", "EMI & loans": "EMI", Transport: "Travel", Transfers: "Sent to people", Investments: "Invested", Cash: "Cash taken out", Income: "Money in" };
export const labelOf = (cat) => LABEL[cat] ?? cat;

/** Shorter names for the narrowest blocks. */
const BRIEF = { Subscriptions: "Subs", "Food & dining": "Food", Transfers: "To people" };
const brief = (cats) => (cats.length > 2 ? "Smaller" : cats.map((c, i) => (i ? (BRIEF[c] ?? labelOf(c)).toLowerCase() : BRIEF[c] ?? labelOf(c))).join(", "));

const FIXED = ["Rent", "EMI & loans", "Bills & utilities", "Subscriptions"];

/** Splits a month into what was fixed, what was everyday and what was kept. Together they add up to `total`. */
export function monthOf(rows, ym) {
  const list = rows.filter((r) => r.date.startsWith(ym));
  const came = list.reduce((t, r) => t + r.credit, 0), went = list.reduce((t, r) => t + r.debit, 0);
  const by = {};
  for (const r of list) if (r.debit > 0) by[r.category] = (by[r.category] ?? 0) + r.debit;
  const pick = (test) => Object.entries(by).filter(([c]) => test(c)).map(([cat, value]) => ({ id: cat, cats: [cat], name: labelOf(cat), brief: brief([cat]), value })).sort((a, b) => b.value - a.value);
  const left = Math.max(0, came - went);
  const keep = [...(left > 0 ? [{ id: "left", cats: [], name: "Left over", brief: "Left", value: left }] : []), ...pick((c) => c === "Investments")];
  const groups = [
    { id: "fixed", name: "Fixed", blocks: pick((c) => FIXED.includes(c)) },
    { id: "day", name: "Everyday", blocks: pick((c) => c !== "Investments" && !FIXED.includes(c)) },
    { id: "keep", name: "Yours to keep", blocks: keep },
  ].map((g) => ({ ...g, total: g.blocks.reduce((t, b) => t + b.value, 0) })).filter((g) => g.total > 0);
  return { ym, came, went, short: Math.max(0, went - came), total: groups.reduce((t, g) => t + g.total, 0), groups };
}

/** Joins the smallest blocks of a group until the joined one is worth at least `min`, so every block can carry its name. */
export function joinSmall(blocks, min) {
  const out = [...blocks].sort((a, b) => b.value - a.value);
  while (out.length > 1 && out.at(-1).value < min) {
    const small = out.pop(), next = out.pop();
    const cats = [...next.cats, ...small.cats], value = next.value + small.value;
    // Money left over has no payments to list, so a block that holds it stays the "left" block.
    if (next.id === "left" || small.id === "left") { out.push({ id: "left", cats, name: "Left over and invested", brief: "Left", value }); continue; }
    const name = cats.length === 2 ? `${labelOf(cats[0])}${/ and /.test(labelOf(cats[0])) ? "," : " and"} ${labelOf(cats[1]).toLowerCase()}` : "Smaller things";
    out.push({ id: cats.join("+"), cats, name, brief: brief(cats), value });
    out.sort((a, b) => b.value - a.value);
  }
  return out;
}

/** Squarified treemap: fills the box with blocks whose areas match their values. */
export function squarify(blocks, x, y, w, h) {
  const out = [], sum = blocks.reduce((t, b) => t + b.value, 0);
  if (!sum || w <= 0 || h <= 0) return out;
  const items = blocks.map((b) => ({ b, a: (b.value / sum) * w * h }));
  const worst = (row, side) => { const s = row.reduce((t, i) => t + i.a, 0), d = s / side; return Math.max(...row.map((i) => Math.max(d / (i.a / d), i.a / d / d))); };
  while (items.length) {
    const side = Math.min(w, h), row = [items.shift()];
    while (items.length && worst([...row, items[0]], side) <= worst(row, side)) row.push(items.shift());
    const depth = row.reduce((t, i) => t + i.a, 0) / side;
    let at = 0;
    for (const i of row) {
      const len = i.a / depth;
      out.push(w <= h ? { ...i.b, x: x + at, y, w: len, h: depth } : { ...i.b, x, y: y + at, w: depth, h: len });
      at += len;
    }
    if (w <= h) { y += depth; h -= depth; } else { x += depth; w -= depth; }
  }
  return out;
}

/** Splits a length by value, but gives nothing less than `floor`, so a tiny group can still be pressed. */
export function share(values, length, floor) {
  const small = new Set();
  for (;;) {
    const free = length - small.size * floor, sum = values.reduce((t, v, i) => t + (small.has(i) ? 0 : v), 0);
    const next = values.findIndex((v, i) => !small.has(i) && (v / sum) * free < floor);
    if (next === -1 || small.size === values.length - 1) return values.map((v, i) => (small.has(i) ? floor : (v / sum) * free));
    small.add(next);
  }
}

/** The whole month in a box: groups side by side on a wide screen, stacked on a phone. */
export function layout(month, W, H, stacked = W < 700) {
  let at = 0;
  const min = (month.total * (stacked ? 5200 : 13000)) / (W * H);
  const sizes = share(month.groups.map((g) => g.total), stacked ? H : W, 44);
  return month.groups.map((g, i) => {
    const size = sizes[i];
    const box = stacked ? [0, at, W, size] : [at, 0, size, H];
    at += size;
    return { ...g, x: box[0], y: box[1], w: box[2], h: box[3], blocks: squarify(joinSmall(g.blocks, min), ...box) };
  });
}
