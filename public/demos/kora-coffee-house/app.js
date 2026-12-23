// Kora Coffee House demo. Content lives in data/*.json so the owner edits text, not code.
const $ = (sel) => document.querySelector(sel);
import { addDays, mumbaiNow, openState, pretty, slotsFor } from "./hours.js";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function renderMenu(menu) {
  const tabs = $("#menu-tabs"), list = $("#menu-items");
  let section = menu.sections[0].id, tag = "all";
  $("#menu-updated").textContent = `Prices in rupees, taxes included. Updated ${new Date(`${menu.updated.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "long" })}.`;

  menu.sections.forEach((s, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab"); b.id = `tab-${s.id}`; b.textContent = s.name;
    b.setAttribute("aria-selected", String(i === 0));
    b.tabIndex = i === 0 ? 0 : -1;
    b.addEventListener("click", () => { section = s.id; sync(); });
    b.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const idx = menu.sections.findIndex((x) => x.id === section);
      const n = menu.sections[(idx + (e.key === "ArrowRight" ? 1 : -1) + menu.sections.length) % menu.sections.length];
      section = n.id; sync(); $(`#tab-${n.id}`).focus();
    });
    tabs.append(b);
  });

  $("#menu-filters").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip"); if (!chip) return;
    tag = chip.dataset.tag;
    document.querySelectorAll("#menu-filters .chip").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    sync();
  });

  function sync() {
    tabs.querySelectorAll('[role="tab"]').forEach((t) => { const on = t.id === `tab-${section}`; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    list.setAttribute("aria-labelledby", `tab-${section}`);
    const items = menu.sections.find((s) => s.id === section).items.filter((it) =>
      tag === "all" ? true : tag === "veg" ? (it.tags ?? []).some((t) => t === "veg" || t === "vegan") : (it.tags ?? []).includes(tag));
    list.replaceChildren(...(items.length ? items.map(card) : [Object.assign(document.createElement("li"), { className: "empty", textContent: "Nothing here with that filter. Try another section." })]));
  }
  sync();
}

function card(it) {
  const li = document.createElement("li");
  const h = document.createElement("h3"); h.textContent = it.name;
  const p = document.createElement("span"); p.className = "price"; p.textContent = inr.format(it.price);
  const d = document.createElement("p"); d.textContent = it.desc;
  li.append(h, p, d);
  if (it.tags?.length) {
    const b = document.createElement("div"); b.className = "badges";
    it.tags.forEach((t) => { const s = document.createElement("span"); s.className = `badge ${t}`; s.textContent = t === "signature" ? "House favourite" : t; b.append(s); });
    li.append(b);
  }
  return li;
}

function renderSite(site) {
  $("#tagline").textContent = site.tagline;
  $("#address").textContent = site.address;
  $("#year").textContent = new Date().getFullYear();

  $("#hours").replaceChildren(...site.hours.map((h) => {
    const tr = document.createElement("tr"); tr.dataset.day = h.day;
    tr.innerHTML = `<td></td><td></td>`;
    tr.children[0].textContent = h.day; tr.children[1].textContent = `${pretty(h.open)} – ${pretty(h.close)}`;
    return tr;
  }));

  // Event dates are calendar dates in Mumbai, so compare and print them as dates, not instants.
  const today = mumbaiNow().date;
  const upcoming = site.events.filter((e) => e.date >= today).slice(0, 3);
  if (!upcoming.length) {
    const li = document.createElement("li"); li.className = "empty";
    li.textContent = "Nothing on the calendar right now. New events go up here first.";
    $("#event-list").replaceChildren(li);
  } else $("#event-list").replaceChildren(...upcoming.map((e) => {
    const li = document.createElement("li");
    const t = document.createElement("time"); t.dateTime = e.date;
    t.textContent = new Date(`${e.date}T00:00:00Z`).toLocaleDateString("en-IN", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
    const h = document.createElement("h3"); h.textContent = e.title;
    const p = document.createElement("p"); p.textContent = e.body;
    li.append(t, h, p); return li;
  }));

  const booking = setupBooking(site);
  // Keep "Open now", today's row and the booking dates right if the page stays open.
  const tick = () => { refreshStatus(site); booking.refresh(); };
  tick();
  setInterval(tick, 60_000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
}

function refreshStatus(site) {
  const now = mumbaiNow();
  const st = openState(site.hours, now);
  const el = $("#open-status"); el.textContent = st.text;
  el.classList.toggle("open", st.open); el.classList.toggle("closed", !st.open);
  document.querySelectorAll("#hours tr").forEach((tr) => tr.classList.toggle("today", tr.dataset.day === now.day));
}

function setupBooking(site) {
  const form = $("#book-form"), msg = $("#form-msg"), date = form.elements.date, time = form.elements.time;
  let today = "", mustChoose = false;

  function fillTimes() {
    const keep = time.value;
    const slots = slotsFor(site.hours, date.value);
    const opts = slots.map((s) => new Option(pretty(s), s));
    // If the chosen time has passed, ask again, and keep asking until they pick, rather than quietly picking the next one.
    if (keep && !slots.includes(keep)) mustChoose = true;
    if (!slots.length) opts.push(new Option("No times left that day", ""));
    else if (mustChoose) opts.unshift(new Option("Choose another time", ""));
    time.replaceChildren(...opts);
    time.value = slots.includes(keep) ? keep : mustChoose ? "" : time.value;
  }
  time.addEventListener("change", () => { if (time.value) mustChoose = false; });
  date.addEventListener("change", () => { mustChoose = false; });
  function refresh() {
    const now = mumbaiNow().date;
    if (now === today) { fillTimes(); return; }
    const first = !today; today = now;
    date.min = today; date.max = addDays(today, 30);
    // Default to today, or tomorrow once today's last slot has gone.
    if (first || !date.value || date.value < today) date.value = slotsFor(site.hours, today).length ? today : addDays(today, 1);
    fillTimes();
  }
  date.addEventListener("change", fillTimes);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    fillTimes(); // a slot may have passed while the form was open
    let firstBad = null;
    [...form.elements].forEach((el) => { if (!el.willValidate) return; const bad = !el.checkValidity(); el.setAttribute("aria-invalid", String(bad)); if (bad && !firstBad) firstBad = el; });
    if (firstBad) { msg.className = "form-msg err"; msg.textContent = "Please check the highlighted fields."; firstBad.focus(); return; }
    const f = new FormData(form);
    msg.className = "form-msg ok";
    msg.textContent = `Thanks, ${f.get("name")}. In the real site this would send a WhatsApp confirmation for ${f.get("guests")} on ${new Date(`${f.get("date")}T00:00:00Z`).toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "short" })} at ${pretty(f.get("time"))}. This demo sends nothing.`;
    form.reset(); today = ""; mustChoose = false; refresh();
  });
  // The fields start disabled in the HTML, so the form can't send anything until this handler is in place.
  $("#book-fields").disabled = false;
  return { refresh };
}

const load = (p) => fetch(p).then((r) => { if (!r.ok) throw new Error(p); return r.json(); });
Promise.all([load("data/site.json"), load("data/menu.json")])
  .then(([site, menu]) => { renderSite(site); renderMenu(menu); })
  .catch((err) => { console.error(err); $("#open-status").textContent = "Couldn't load today's details. Please refresh."; });
