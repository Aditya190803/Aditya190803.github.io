// Scheduling logic for the Pearl Lane Dental demo. No DOM, so `npm test` covers it.

export const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
export const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
export const label = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`; };
/** Day of week (0 = Sunday) of a YYYY-MM-DD date, read as a calendar date, not a moment in time. */
export const weekday = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();
export const addDays = (iso, n) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

const overlaps = (a0, a1, b0, b1) => a0 < b1 && b0 < a1;

/**
 * Free start times for one dentist, service and date.
 * `bookings` are { date, dentist, start, minutes, status } and cancelled ones don't block.
 * `nowMin` hides times already past when the date is today.
 */
export function freeSlots(clinic, { date, dentistId, serviceId, bookings = [], nowMin = -1 }) {
  const dentist = clinic.dentists.find((d) => d.id === dentistId);
  const service = clinic.services.find((s) => s.id === serviceId);
  const day = weekday(date);
  if (!dentist || !service || !clinic.openDays.includes(day) || !dentist.days.includes(day)) return [];
  const start = toMin(clinic.hours.start), end = toMin(clinic.hours.end);
  const [l0, l1] = clinic.hours.lunch.map(toMin);
  const taken = bookings.filter((b) => b.date === date && b.dentist === dentistId && b.status !== "cancelled");
  const out = [];
  for (let t = start; t + service.minutes <= end; t += clinic.slotMinutes) {
    if (t <= nowMin) continue;
    if (overlaps(t, t + service.minutes, l0, l1)) continue;
    if (taken.some((b) => overlaps(t, t + service.minutes, toMin(b.start), toMin(b.start) + b.minutes))) continue;
    out.push(toHHMM(t));
  }
  return out;
}

/** Small deterministic generator so every day of the demo has a believable, stable diary. */
function seeded(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
const hash = (str) => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const FIRST = ["Aarav", "Diya", "Kabir", "Ishita", "Vihaan", "Sara", "Arjun", "Myra", "Reyansh", "Anika", "Zoya", "Aditi", "Neil", "Tara", "Yash"];
const LAST = ["Shah", "Patil", "Menon", "Rao", "Desai", "Khan", "Joshi", "Nair", "Gupta", "Fernandes"];

export function demoBookings(clinic, date) {
  const rnd = seeded(hash(date));
  const list = [];
  for (const d of clinic.dentists) {
    for (let i = 0; i < 9; i++) {
      const svc = clinic.services[Math.floor(rnd() * clinic.services.length)];
      const free = freeSlots(clinic, { date, dentistId: d.id, serviceId: svc.id, bookings: list });
      if (!free.length || rnd() < 0.25) continue;
      const start = free[Math.floor(rnd() * free.length)];
      list.push({ id: `S-${hash(date + d.id + i).toString(36).slice(0, 5).toUpperCase()}`, date, dentist: d.id, service: svc.id, start, minutes: svc.minutes, patient: `${FIRST[Math.floor(rnd() * FIRST.length)]} ${LAST[Math.floor(rnd() * LAST.length)]}`, phone: "+91 00000 " + String(Math.floor(rnd() * 90000) + 10000), status: "booked", source: "demo" });
    }
  }
  return list.sort((a, b) => a.start.localeCompare(b.start));
}

/** A calendar file so the patient can add the visit to their phone. */
export function ics({ id, date, start, minutes, serviceName, dentistName, clinicName }) {
  const stamp = (d, t) => `${d.replaceAll("-", "")}T${t.replace(":", "")}00`;
  const end = toHHMM(toMin(start) + minutes);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pearl Lane Dental demo//EN", "BEGIN:VEVENT", `UID:${id}@pearl-lane.demo`, `DTSTART;TZID=Asia/Kolkata:${stamp(date, start)}`, `DTEND;TZID=Asia/Kolkata:${stamp(date, end)}`, `SUMMARY:${serviceName} at ${clinicName}`, `DESCRIPTION:With ${dentistName}. Booking ${id}. Demo booking, not a real appointment.`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}

/** CSV for the front desk's export button. Quotes every field. */
export function toCSV(rows, columns) {
  const q = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  return [columns.map((c) => q(c.label)).join(","), ...rows.map((r) => columns.map((c) => q(c.get(r))).join(","))].join("\n");
}

export const STATUSES = ["booked", "arrived", "done", "no-show", "cancelled"];
