// The demo's "database": seeded diary + bookings and status changes saved in this browser.
import { demoBookings } from "./clinic.js";

const KEY = "pl-bookings", STATUS = "pl-status";
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

export function bookingsFor(clinic, date) {
  const overrides = read(STATUS, {});
  const mine = read(KEY, []).filter((b) => b.date === date);
  return [...demoBookings(clinic, date), ...mine]
    .map((b) => ({ ...b, status: overrides[b.id] ?? b.status }))
    .sort((a, b) => a.start.localeCompare(b.start));
}

export function addBooking(b) { localStorage.setItem(KEY, JSON.stringify([...read(KEY, []), b])); }
export function setStatus(id, status) { localStorage.setItem(STATUS, JSON.stringify({ ...read(STATUS, {}), [id]: status })); }
export function resetDemo() { localStorage.removeItem(KEY); localStorage.removeItem(STATUS); }

/** Today's date and minute in Mumbai. */
export function mumbaiToday(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, minute: (Number(p.hour) % 24) * 60 + Number(p.minute) };
}
