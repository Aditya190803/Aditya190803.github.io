import { addDays, freeSlots, ics, label, weekday } from "./clinic.js";
import { addBooking, bookingsFor, mumbaiToday } from "./db.js";

const $ = (s) => document.querySelector(s);
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pick = { service: null, dentist: null, date: null, start: null };
let clinic;

function radio(name, value, html, { checked = false, disabled = false } = {}) {
  const l = document.createElement("label"); l.className = "opt";
  const i = Object.assign(document.createElement("input"), { type: "radio", name, value, checked, disabled });
  const s = document.createElement("span"); s.innerHTML = html;
  l.append(i, s); return l;
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function stepState() {
  const has2 = !!pick.service, has3 = has2 && pick.dentist && pick.date && pick.start;
  $("#s2").disabled = !has2; $("#s3").disabled = !has3;
  document.querySelectorAll(".steps li").forEach((li) => {
    const n = Number(li.dataset.step);
    li.classList.toggle("done", (n === 1 && has2) || (n === 2 && has3));
    li.classList.toggle("on", n === 1 || (n === 2 && has2) || (n === 3 && has3));
  });
  const svc = clinic.services.find((s) => s.id === pick.service), den = clinic.dentists.find((d) => d.id === pick.dentist);
  $("#summary").textContent = has3 ? `${svc.name} with ${den.name}, ${new Date(pick.date + "T12:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} at ${label(pick.start)}. ${svc.minutes} minutes, ${inr.format(svc.fee)} paid at the clinic.` : "";
}

function renderServices() {
  $("#services").replaceChildren(...clinic.services.map((s) => radio("service", s.id, `${esc(s.name)}<small>${s.minutes} min · ${inr.format(s.fee)}</small>`)));
  $("#services").addEventListener("change", (e) => { pick.service = e.target.value; pick.start = null; renderDentists(); renderSlots(); stepState(); });
}

function renderDentists() {
  $("#dentists").replaceChildren(...clinic.dentists.map((d) => radio("dentist", d.id, `${esc(d.name)}<small>${esc(d.focus)}</small>`, { checked: d.id === pick.dentist })));
  if (!pick.dentist) { pick.dentist = clinic.dentists[0].id; $("#dentists input").checked = true; }
  renderDays();
}

function renderDays() {
  const today = mumbaiToday().date;
  const den = clinic.dentists.find((d) => d.id === pick.dentist);
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  const works = (iso) => clinic.openDays.includes(weekday(iso)) && den.days.includes(weekday(iso));
  if (!pick.date || !works(pick.date)) pick.date = days.find(works) ?? null;
  $("#days").replaceChildren(...days.map((iso, i) => {
    const d = new Date(iso + "T12:00");
    return radio("date", iso, `${i === 0 ? "Today" : DAY[weekday(iso)]}<small>${d.getDate()} ${d.toLocaleDateString("en-IN", { month: "short" })}</small>`, { checked: iso === pick.date, disabled: !works(iso) });
  }));
}

function renderSlots() {
  const box = $("#slots");
  if (!pick.service || !pick.date) { box.replaceChildren(); return; }
  const now = mumbaiToday();
  const slots = freeSlots(clinic, { date: pick.date, dentistId: pick.dentist, serviceId: pick.service, bookings: bookingsFor(clinic, pick.date), nowMin: pick.date === now.date ? now.minute : -1 });
  if (!slots.includes(pick.start)) pick.start = null;
  box.replaceChildren(...(slots.length ? slots.map((t) => radio("start", t, label(t), { checked: t === pick.start })) : [Object.assign(document.createElement("p"), { className: "none", textContent: "Fully booked that day. Try another day or dentist." })]));
}

function setup() {
  renderServices();
  $("#dentists").addEventListener("change", (e) => { pick.dentist = e.target.value; renderDays(); renderSlots(); stepState(); });
  $("#days").addEventListener("change", (e) => { pick.date = e.target.value; renderSlots(); stepState(); });
  $("#slots").addEventListener("change", (e) => { pick.start = e.target.value; stepState(); $("#s3").querySelector("input").focus({ preventScroll: true }); });

  $("#book").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.currentTarget.elements, msg = $("#msg");
    const nameOk = f.patient.value.trim().length > 1, phoneOk = /^(\+91)?[6-9]\d{9}$/.test(f.phone.value.replace(/[\s-]/g, ""));
    f.patient.setAttribute("aria-invalid", String(!nameOk)); f.phone.setAttribute("aria-invalid", String(!phoneOk));
    if (!nameOk || !phoneOk) { msg.className = "form-msg err"; msg.textContent = !nameOk ? "Please enter your name." : "Please enter a 10-digit mobile number."; (nameOk ? f.phone : f.patient).focus(); return; }
    // Someone may have taken the slot while this page was open: check again before saving.
    const still = freeSlots(clinic, { date: pick.date, dentistId: pick.dentist, serviceId: pick.service, bookings: bookingsFor(clinic, pick.date) });
    if (!still.includes(pick.start)) { msg.className = "form-msg err"; msg.textContent = "That time was just taken. Please pick another."; renderSlots(); stepState(); return; }
    const svc = clinic.services.find((s) => s.id === pick.service), den = clinic.dentists.find((d) => d.id === pick.dentist);
    const id = "PL-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    addBooking({ id, date: pick.date, dentist: den.id, service: svc.id, start: pick.start, minutes: svc.minutes, patient: f.patient.value.trim(), phone: f.phone.value.trim(), status: "booked", first: f.first.checked, source: "online" });
    const file = ics({ id, date: pick.date, start: pick.start, minutes: svc.minutes, serviceName: svc.name, dentistName: den.name, clinicName: clinic.name });
    $("#ics").href = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
    $("#ok-text").textContent = `${$("#summary").textContent} Your booking number is ${id}. It now shows on the front-desk screen.`;
    $("#book").hidden = true; $("#confirmed").hidden = false; $("#confirmed").focus();
  });
  $("#again").addEventListener("click", () => location.reload());
}

fetch("data/clinic.json").then((r) => r.json()).then((c) => { clinic = c; setup(); stepState(); }).catch((err) => { console.error(err); $("#services").textContent = "Couldn't load the clinic's schedule. Please refresh."; });
