// Local search for Docket: passages, BM25 ranking and sentence highlighting. No network, no DOM.

const STOP = new Set("a an and are as at be but by can could do does for from has have how i if in into is it its me my of on or our please so that the their them then there these they this to us was we what when where which who why will with would you your yours about after before does did done get got should than".split(" "));

/** Lower-case word stems: "filing", "filed", "files" all become "fil". */
export function tokens(text) {
  return (text.toLowerCase().normalize("NFKD").match(/[a-z0-9₹]+/g) ?? [])
    .filter((w) => !STOP.has(w))
    .map((w) => (w.length > 3 ? w.replace(/(ings|ing|edly|ed|es|s|ly)$/, "") : w).replace(/(.{2,})e$/, "$1"));
}

/** Splits page text into overlapping passages of about `size` words, remembering the page number. */
export function passages(pages, size = 90, overlap = 30) {
  const out = [];
  pages.forEach((text, i) => {
    const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    let buf = [];
    const flush = () => { if (buf.length) out.push({ page: i + 1, text: buf.join("\n\n") }); };
    for (const p of paras) {
      const words = p.split(/\s+/).length;
      const cur = buf.join(" ").split(/\s+/).length;
      if (buf.length && cur + words > size) { flush(); const last = buf.at(-1); buf = last.split(/\s+/).length <= overlap ? [last] : []; }
      buf.push(p);
    }
    flush();
  });
  return out.map((p, id) => ({ ...p, id, toks: tokens(p.text) }));
}

/** Okapi BM25 over the passages. Returns passages with a score, best first. */
export function search(index, query, k = 4) {
  const q = [...new Set(tokens(query))];
  if (!q.length || !index.length) return [];
  const N = index.length, avg = index.reduce((s, p) => s + p.toks.length, 0) / N;
  const df = Object.fromEntries(q.map((t) => [t, index.filter((p) => p.toks.includes(t)).length]));
  const k1 = 1.4, b = 0.75;
  return index
    .map((p) => {
      let score = 0;
      for (const t of q) {
        const tf = p.toks.filter((x) => x === t).length;
        if (!tf) continue;
        const idf = Math.log(1 + (N - df[t] + 0.5) / (df[t] + 0.5));
        score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * p.toks.length) / avg)));
      }
      return { ...p, score };
    })
    .filter((p) => p.score > 0)
    .sort((a, b2) => b2.score - a.score)
    .slice(0, k);
}

/** The sentences of a passage that share the most words with the question, in reading order. */
export function bestSentences(text, query, max = 2) {
  const q = new Set(tokens(query));
  const sentences = text.replace(/\n+/g, " ").match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) ?? [text];
  const scored = sentences.map((s, i) => ({ s: s.trim(), i, n: tokens(s).filter((t) => q.has(t)).length }));
  const top = scored.filter((x) => x.n > 0).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, max).sort((a, b) => a.i - b.i);
  return top.map((x) => x.s);
}

/** Splits text into plain and matching parts, so the page can wrap matches in <mark> without innerHTML. */
export function markParts(text, query) {
  const q = new Set(tokens(query));
  return text.split(/(\s+)/).map((w) => ({ text: w, hit: /\S/.test(w) && tokens(w).some((t) => q.has(t)) }));
}
