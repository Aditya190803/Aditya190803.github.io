import { addDays, freeSlots, label, STATUSES, toCSV, toMin } from "./clinic.js";
import { bookingsFor, mumbaiToday, resetDemo, setStatus } from "./db.js";

const $ = (s) => document.querySelector(s);
let clinic, date;
const NEXT = { booked: ["arrived", "no-show", "cancelled"], arrived: ["done"], done: [], "no-show": ["booked"], cancelled: ["booked"] };
const ACTION = { arrived: "Arrived", "no-show": "No-show", cancelled: "Cancel", done: "Done", booked: "Restore" };

const view = () => {
  const q = $("#search").value.trim().toLowerCase(), den = $("#dentist").value, st = $("#status").value;
  return bookingsFor(clinic, date).filter((b) => (den === "all" || b.dentist === den) && (st === "all" || b.status === st) && (!q || `${b.patient} ${b.phone} ${b.id}`.toLowerCase().includes(q)));
};

function render() {
  const all = bookingsFor(clinic, date), now = mumbaiToday();
  const d = new Date(date + "T12:00");
  $("#today-line").textContent = `${d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}${date === now.date ? " · today" : ""}`;
  const live = all.filter((b) => b.status !== "cancelled");
  const free = clinic.dentists.reduce((n, den) => n + freeSlots(clinic, { date, dentistId: den.id, serviceId: "pain", bookings: all, nowMin: date === now.date ? now.minute : -1 }).length, 0);
  const stats = [["Visits booked", live.length, "accent"], ["Arrived or done", live.filter((b) => b.status === "arrived" || b.status === "done").length], ["No-shows", all.filter((b) => b.status === "no-show").length], ["Booked online", all.filter((b) => b.source === "online").length], ["Free 15-min slots", free]];
  $("#stats").replaceChildren(...stats.map(([k, v, c]) => { const s = document.createElement("div"); s.className = `stat ${c ?? ""}`; s.innerHTML = `<b>${v}</b><span></span>`; s.querySelector("span").textContent = k; return s; }));

  const rows = view();
  $("#caption").textContent = `${rows.length} appointments`;
  if (!rows.length) { $("#rows").innerHTML = `<tr class="empty"><td colspan="6">${all.length ? "No appointments match these filters." : "The clinic is closed this day."}</td></tr>`; return; }
  $("#rows").replaceChildren(...rows.map((b) => {
    const tr = document.createElement("tr");
    const svc = clinic.services.find((s) => s.id === b.service), den = clinic.dentists.find((x) => x.id === b.dentist);
    if (date === now.date && now.minute >= toMin(b.start) && now.minute < toMin(b.start) + b.minutes) tr.className = "now";
    tr.innerHTML = `<td class="time"></td><td><b class="pt"></b><span class="sub ph"></span></td><td class="svc"></td><td class="den"></td><td><span class="pill"></span></td><td><div class="acts"></div></td>`;
    tr.querySelector(".time").textContent = label(b.start);
    tr.querySelector(".pt").textContent = b.patient;
    if (b.source === "online") tr.querySelector(".pt").insertAdjacentHTML("afterend", '<span class="new">ONLINE</span>');
    tr.querySelector(".ph").textContent = `${b.phone} · ${b.id}${b.first ? " · first visit" : ""}`;
    tr.querySelector(".svc").textContent = `${svc?.name ?? b.service} (${b.minutes} min)`;
    tr.querySelector(".den").textContent = den?.name.replace("Dr. ", "Dr ") ?? b.dentist;
    const pill = tr.querySelector(".pill"); pill.textContent = b.status; pill.classList.add(b.status);
    const acts = tr.querySelector(".acts");
    NEXT[b.status].forEach((s) => {
      const btn = document.createElement("button"); btn.type = "button"; btn.textContent = ACTION[s];
      btn.setAttribute("aria-label", `${ACTION[s]}: ${b.patient} at ${label(b.start)}`);
      btn.addEventListener("click", () => { setStatus(b.id, s); render(); });
      acts.append(btn);
    });
    return tr;
  }));
}

function go(iso) { date = iso; $("#date").value = iso; render(); }

function setup() {
  clinic.dentists.forEach((d) => $("#dentist").append(new Option(d.name, d.id)));
  STATUSES.forEach((s) => $("#status").append(new Option(s[0].toUpperCase() + s.slice(1), s)));
  ["#search", "#dentist", "#status"].forEach((s) => $(s).addEventListener("input", render));
  $("#date").addEventListener("change", (e) => e.target.value && go(e.target.value));
  $("#prev").addEventListener("click", () => go(addDays(date, -1)));
  $("#next").addEventListener("click", () => go(addDays(date, 1)));
  $("#reset").addEventListener("click", () => { resetDemo(); render(); });
  $("#csv").addEventListener("click", () => {
    const csv = toCSV(view(), [
      { label: "Date", get: (b) => b.date }, { label: "Time", get: (b) => b.start }, { label: "Booking", get: (b) => b.id },
      { label: "Patient", get: (b) => b.patient }, { label: "Phone", get: (b) => b.phone },
      { label: "Treatment", get: (b) => clinic.services.find((s) => s.id === b.service)?.name }, { label: "Dentist", get: (b) => clinic.dentists.find((d) => d.id === b.dentist)?.name },
      { label: "Status", get: (b) => b.status }, { label: "Source", get: (b) => b.source },
    ]);
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([csv], { type: "text/csv" })), download: `pearl-lane-${date}.csv` });
    a.click(); URL.revokeObjectURL(a.href);
  });
  go(mumbaiToday().date);
}

fetch("data/clinic.json").then((r) => r.json()).then((c) => { clinic = c; setup(); }).catch((err) => { console.error(err); $("#today-line").textContent = "Couldn't load the diary. Please refresh."; });
