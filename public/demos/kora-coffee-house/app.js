// Kora Coffee House demo. Content lives in data/*.json so the owner edits text, not code.
import { addDays, mumbaiNow, pretty, shopSign, slotsFor } from "./hours.js";

const $ = (sel) => document.querySelector(sel);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
/** A calendar date printed as that date, whatever the visitor's time zone. */
const day = (iso, opts) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { timeZone: "UTC", ...opts });
const clock = (min) => pretty(`${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`);

/* The menu board: every section at once, with a filter */
function renderMenu(menu) {
  const fits = { all: () => true, veg: (t) => t.includes("veg") || t.includes("vegan"), vegan: (t) => t.includes("vegan"), signature: (t) => t.includes("signature") };
  function draw(tag) {
    $("#board").replaceChildren(...menu.sections.map((s) => {
      const box = el("div"), ul = el("ul"), items = s.items.filter((it) => fits[tag](it.tags ?? []));
      ul.append(...(items.length ? items.map((it) => {
        const li = el("li"), tags = (it.tags ?? []).map((t) => ({ veg: "Vegetarian", vegan: "Vegan", signature: "House favourite" })[t]).filter(Boolean);
        li.append(el("b", "", it.name), el("span", "price", inr.format(it.price)), el("p", "", it.desc));
        if (tags.length) li.append(el("p", "tags", tags.reverse().join(", ").replace(", V", ", v")));
        return li;
      }) : [el("li", "none", "Nothing here for that. Try another section.")]));
      box.append(el("h3", "", s.name), ul);
      return box;
    }));
  }
  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tag]"); if (!b) return;
    document.querySelectorAll("[data-tag]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    draw(b.dataset.tag);
  });
  $("#menu-updated").textContent = `Prices in rupees with taxes included, updated ${day(menu.updated.slice(0, 10), { day: "numeric", month: "long" })}.`;
  draw("all");
}

function renderSite(site) {
  $("#tagline").textContent = site.tagline;
  $("#address").textContent = site.address;
  $("#hours").replaceChildren(...site.hours.map((h) => {
    const tr = el("tr"); tr.dataset.day = h.day;
    tr.append(el("th", "", h.day), el("td", "", `${pretty(h.open)} to ${pretty(h.close)}`));
    tr.firstChild.scope = "row";
    return tr;
  }));

  // Event dates are calendar dates in Mumbai, so past ones drop off by themselves.
  const upcoming = site.events.filter((e) => e.date >= mumbaiNow().date).slice(0, 3);
  $("#event-list").replaceChildren(...(upcoming.length ? upcoming.map((e) => {
    const li = el("li"), t = el("time"); t.dateTime = e.date;
    t.append(el("b", "", day(e.date, { day: "numeric" })), el("span", "", day(e.date, { month: "long" })), el("span", "", day(e.date, { weekday: "long" })));
    li.append(t, el("h3", "", e.title), el("p", "", e.body));
    return li;
  }) : [el("li", "none", "Nothing on the calendar right now. New events go up here first.")]));

  const booking = setupBooking(site), shop = setupShop(site);
  // Keep the shutter, today's row and the booking dates right if the page stays open.
  const tick = () => { shop(); booking(); };
  tick();
  setInterval(tick, 60_000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });
}

/* The shopfront: the sign and the shutter follow the hours, now or at the time on the slider */
function setupShop(site) {
  const at = $("#at"), back = $("#now");
  let later = false;
  function draw() {
    const now = mumbaiNow();
    if (!later) at.value = now.minutes;
    const minutes = later ? Number(at.value) : now.minutes;
    const s = shopSign(site.hours, { ...now, minutes });
    const words = s.text.replace(/ (?=[ap]m\b)/, "\u00a0"); // keep "8 am" on one line
    if ($("#sign").textContent !== words) $("#sign").textContent = words;
    $("#shop").dataset.state = s.state;
    const status = { open: "we’re open", last: "it’s our last hour", closed: "we’re closed" }[s.state];
    $("#at-text").textContent = later ? `At ${clock(minutes)} today ${status}` : `It’s ${clock(minutes)} in Mumbai. Slide to check another time.`;
    at.setAttribute("aria-valuetext", `${clock(minutes)}, ${status}`);
    back.hidden = !later;
    document.querySelectorAll("#hours tr").forEach((tr) => tr.classList.toggle("today", tr.dataset.day === now.day));
  }
  at.addEventListener("input", () => { later = true; draw(); });
  back.addEventListener("click", () => { later = false; draw(); at.focus(); });
  at.disabled = false;
  return draw;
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
  date.addEventListener("change", () => { mustChoose = false; fillTimes(); });
  function refresh() {
    const now = mumbaiNow().date;
    if (now === today) { fillTimes(); return; }
    const first = !today; today = now;
    date.min = today; date.max = addDays(today, 30);
    // Default to today, or tomorrow once today's last slot has gone.
    if (first || !date.value || date.value < today) date.value = slotsFor(site.hours, today).length ? today : addDays(today, 1);
    fillTimes();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    fillTimes(); // a slot may have passed while the form was open
    let firstBad = null;
    [...form.elements].forEach((x) => { if (!x.willValidate) return; const bad = !x.checkValidity(); x.setAttribute("aria-invalid", String(bad)); if (bad && !firstBad) firstBad = x; });
    if (firstBad) {
      const say = { name: "Please add your name.", phone: "Please add a phone number with 10 digits or more.", date: "Please pick a date in the next 30 days.", time: "Please choose a time.", guests: "We can seat 1 to 12 people." };
      msg.className = "form-msg err"; msg.textContent = say[firstBad.name] ?? "Please check the marked field."; firstBad.focus(); return;
    }
    const f = new FormData(form);
    msg.className = "form-msg ok";
    msg.textContent = `Thanks, ${f.get("name")}. A real site would now send a WhatsApp confirmation for ${f.get("guests")} on ${day(f.get("date"), { day: "numeric", month: "long" })} at ${pretty(f.get("time"))}. This demo sends nothing.`;
    form.reset(); today = ""; mustChoose = false; refresh();
  });
  // The fields start disabled in the HTML, so the form can't send anything until this handler is in place.
  $("#book-fields").disabled = false;
  return refresh;
}

$("#theme").addEventListener("click", () => {
  const root = document.documentElement, dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("kora-theme", root.dataset.theme); } catch {}
});

const load = (p) => fetch(p).then((r) => { if (!r.ok) throw new Error(p); return r.json(); });
Promise.all([load("data/site.json"), load("data/menu.json")])
  .then(([site, menu]) => { renderSite(site); renderMenu(menu); })
  .catch((err) => { console.error(err); $("#at-text").textContent = "Today’s hours didn’t load. Please refresh the page."; });
