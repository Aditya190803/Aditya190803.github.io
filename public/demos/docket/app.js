import { bestSentences, markParts, passages, search } from "./search.js";

const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const SUGGESTIONS = ["What's the deadline for sending my documents?", "How much does a salaried return cost?", "What should I do if I get a tax notice?", "How long do you keep my files?"];
const SDK_URL = "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.17.0/+esm";
const MODEL = "claude-opus-5-5";

let doc = { title: "", pages: [] }, index = [], current = 1, mode = "local", busy = false;

/* Document viewer */
function setDoc(title, pages, note = "") {
  doc = { title, pages }; index = passages(pages); current = 1;
  $("#doc-h").textContent = title;
  $("#doc-status").textContent = note || `${pages.length} pages, ${index.length} passages indexed in this browser.`;
  $("#pages").replaceChildren(...pages.map((_, i) => { const b = el("button", "pg", String(i + 1)); b.type = "button"; b.setAttribute("aria-label", `Page ${i + 1}`); b.addEventListener("click", () => showPage(i + 1)); return b; }));
  showPage(1);
}

function showPage(n, highlight = "") {
  current = n;
  document.querySelectorAll(".pg").forEach((b, i) => b.setAttribute("aria-current", i + 1 === n ? "page" : "false"));
  const page = $("#page");
  page.replaceChildren(el("p", "pnum", `Page ${n} of ${doc.pages.length}`));
  for (const para of doc.pages[n - 1].split(/\n\s*\n/)) {
    const p = el("p");
    const hit = highlight && para.replace(/\s+/g, " ").includes(highlight.replace(/\s+/g, " ").slice(0, 60));
    if (hit) p.className = "cited";
    p.textContent = para;
    page.append(p);
  }
  const cited = page.querySelector(".cited");
  if (cited) { cited.scrollIntoView?.({ block: "center", behavior: "smooth" }); }
}

/* Asking */
function addTurn(question) {
  const li = el("li", "turn");
  li.append(el("p", "q", question));
  const a = el("div", "a"); li.append(a);
  $("#thread").append(li);
  li.scrollIntoView?.({ block: "end", behavior: "smooth" });
  return a;
}

function cite(page, quote) {
  const b = el("button", "cite", `p. ${page}`); b.type = "button";
  b.setAttribute("aria-label", `Show page ${page}`);
  b.addEventListener("click", () => { showPage(page, quote); $("#page").focus({ preventScroll: true }); });
  return b;
}

function answerLocally(question, box) {
  const hits = search(index, question, 3);
  if (!hits.length) { box.append(el("p", "none", "I couldn't find that in this document. Try other words, or switch to Ask Claude for a written answer.")); return; }
  const lead = el("p", "lead-in", "Here's what the document says:"); box.append(lead);
  const ul = el("ul", "quotes");
  for (const h of hits) {
    const sentences = bestSentences(h.text, question);
    const li = el("li");
    const quote = el("blockquote");
    for (const part of markParts(sentences.join(" ") || h.text.slice(0, 240), question)) quote.append(part.hit ? el("mark", null, part.text) : document.createTextNode(part.text));
    li.append(quote, cite(h.page, sentences[0] ?? h.text));
    ul.append(li);
  }
  box.append(ul);
  box.append(el("p", "small", "Quick answers match words in the document. Ask Claude writes a full answer from these passages."));
  showPage(hits[0].page, bestSentences(hits[0].text, question)[0] ?? "");
}

async function answerWithClaude(question, box) {
  const key = $("#api-key").value.trim();
  if (!key) { box.append(el("p", "none", "Add your Anthropic API key above to use Ask Claude, or switch back to Quick answers.")); $("#api-key").focus(); return; }
  const hits = search(index, question, 6);
  const context = hits.length ? hits : index.slice(0, 6);
  const text = el("p", "written"); const typing = el("span", "typing", "Reading the passages…");
  box.append(typing, text);
  try {
    const { default: Anthropic } = await import(SDK_URL);
    // A visitor's own key, used from their browser only for this demo. A real deployment keeps the key on a server.
    const client = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 16000,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: "You answer questions about a firm's client handbook for its clients. Use only the documents provided. If they don't contain the answer, say that plainly and suggest asking the engagement partner. Answer in two to four short sentences, in plain English, and cite the passages you rely on.",
      messages: [{
        role: "user",
        content: [
          ...context.map((p) => ({ type: "document", source: { type: "text", media_type: "text/plain", data: p.text }, title: `Page ${p.page}`, citations: { enabled: true } })),
          { type: "text", text: question },
        ],
      }],
    });
    stream.on("text", (delta) => { typing.remove(); text.append(delta); });
    const msg = await stream.finalMessage();
    typing.remove();
    if (msg.stop_reason === "refusal") { text.textContent = "Claude declined to answer this one. Try rephrasing, or use Quick answers."; return; }
    // Rebuild the answer from the final blocks so each cited span gets its page chips.
    text.replaceChildren();
    const pagesUsed = new Map();
    for (const block of msg.content) {
      if (block.type !== "text") continue;
      text.append(block.text);
      for (const c of block.citations ?? []) {
        const p = context[c.document_index];
        if (!p) continue;
        text.append(cite(p.page, c.cited_text));
        pagesUsed.set(p.page, c.cited_text);
      }
    }
    if (pagesUsed.size) { const [page, quote] = pagesUsed.entries().next().value; showPage(page, quote); }
  } catch (err) {
    typing.remove();
    const status = err?.status;
    text.textContent = status === 401 ? "That API key wasn't accepted. Check it and try again." : status === 429 ? "Too many requests right now. Wait a moment and try again." : `Couldn't reach Claude${err?.message ? `: ${err.message}` : ""}. Quick answers still work offline.`;
    text.classList.add("none");
  }
}

$("#ask").addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = $("#q").value.trim();
  if (!question || busy) return;
  busy = true; $("#send").disabled = true; $("#q").value = "";
  const box = addTurn(question);
  try { mode === "claude" ? await answerWithClaude(question, box) : answerLocally(question, box); }
  finally { busy = false; $("#send").disabled = false; }
});
$("#q").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#ask").requestSubmit(); } });
$("#suggest").replaceChildren(...SUGGESTIONS.map((s) => { const b = el("button", "chip", s); b.type = "button"; b.addEventListener("click", () => { $("#q").value = s; $("#ask").requestSubmit(); }); return b; }));
document.querySelector(".mode").addEventListener("click", (e) => {
  const b = e.target.closest("[data-mode]"); if (!b) return;
  mode = b.dataset.mode;
  document.querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  $("#key-box").hidden = mode !== "claude";
  if (mode === "claude" && !$("#api-key").value) $("#api-key").focus();
});

/* Upload: PDF through pdf.js (loaded on demand), or plain text */
$("#file").addEventListener("change", async (e) => {
  const f = e.target.files[0]; if (!f) return;
  const st = $("#doc-status");
  try {
    if (/\.pdf$/i.test(f.name) || f.type === "application/pdf") {
      st.textContent = "Loading the PDF reader…";
      if (!window.pdfjsLib) {
        await new Promise((ok, fail) => document.head.append(Object.assign(document.createElement("script"), { src: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", onload: ok, onerror: () => fail(new Error("Couldn't load the PDF reader.")) })));
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      }
      const pdf = await window.pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
      const pages = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        st.textContent = `Reading page ${i} of ${pdf.numPages}…`;
        const items = (await (await pdf.getPage(i)).getTextContent()).items;
        let out = "", lastY = null;
        for (const it of items) { const y = Math.round(it.transform[5]); if (lastY !== null && Math.abs(y - lastY) > 14) out += "\n\n"; else if (lastY !== null && y !== lastY) out += " "; out += it.str; lastY = y; }
        pages.push(out.trim() || "(No text on this page. It may be a scanned image.)");
      }
      setDoc(f.name.replace(/\.pdf$/i, ""), pages, `${pages.length} pages read from ${f.name}. Nothing was uploaded.`);
    } else {
      const text = await f.text();
      const pages = text.split(/\f|\n{4,}/).map((p) => p.trim()).filter(Boolean);
      setDoc(f.name, pages.length ? pages : [text], `Read ${f.name}. Nothing was uploaded.`);
    }
    $("#thread").querySelectorAll(".turn").forEach((t) => t.remove());
  } catch (err) {
    st.textContent = err.message || "Couldn't read that file.";
  }
});

fetch("data/handbook.json").then((r) => r.json()).then((d) => setDoc("Northgate Advisory client handbook", d.pages)).catch(() => { $("#doc-status").textContent = "Couldn't load the sample handbook. Please refresh."; });
