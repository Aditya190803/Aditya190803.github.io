// Opening-hours logic, kept free of the DOM so it can be tested with `node --test`.
export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const pretty = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const h12 = ((h + 11) % 12) + 1;
  return m ? `${h12}:${String(m).padStart(2, "0")} ${suffix}` : `${h12} ${suffix}`;
};

/** Current date, day and minute in Mumbai, whatever the visitor's own time zone. */
export function mumbaiNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", weekday: "long", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  return { date: `${get("year")}-${get("month")}-${get("day")}`, day: get("weekday"), minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")) };
}

/** A calendar date ("2027-01-09") moved by n days, without time zones getting involved. */
export function addDays(iso, n) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Weekday name of a calendar date. */
export const dayOf = (iso) => DAYS[new Date(`${iso}T00:00:00Z`).getUTCDay()];

/** Half-hourly booking times for a date; for today, only times still ahead in Mumbai. */
export function slotsFor(hours, iso, now = mumbaiNow()) {
  const h = hours.find((x) => x.day === dayOf(iso));
  if (!h) return [];
  const slots = [];
  for (let m = toMinutes(h.open); m <= toMinutes(h.close) - 60; m += 30) {
    if (iso === now.date && m <= now.minutes) continue;
    slots.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return slots;
}

/** "Open now · until 8 pm", "Closed · opens 9 am tomorrow" and so on. */
export function openState(hours, now = mumbaiNow()) {
  const today = hours.find((h) => h.day === now.day);
  if (!today) return { open: false, text: "Hours unavailable" };
  const open = toMinutes(today.open);
  const close = toMinutes(today.close);
  if (now.minutes >= open && now.minutes < close) {
    const left = close - now.minutes;
    return { open: true, text: left <= 60 ? `Open now · closing soon, at ${pretty(today.close)}` : `Open now · until ${pretty(today.close)}` };
  }
  if (now.minutes < open) return { open: false, text: `Closed · opens at ${pretty(today.open)} today` };
  const nextDay = DAYS[(DAYS.indexOf(now.day) + 1) % 7];
  const next = hours.find((h) => h.day === nextDay);
  return { open: false, text: next ? `Closed · opens ${pretty(next.open)} tomorrow` : "Closed" };
}

/** What the signboard says, and whether the shutter is up ("open"), half down ("last" hour) or shut ("closed"). */
export function shopSign(hours, now = mumbaiNow()) {
  const today = hours.find((h) => h.day === now.day);
  if (today && now.minutes < toMinutes(today.open)) return { state: "closed", text: `Opens at ${pretty(today.open)} today` };
  if (today && now.minutes < toMinutes(today.close)) {
    const last = toMinutes(today.close) - now.minutes <= 60;
    return { state: last ? "last" : "open", text: `${last ? "Closing at" : "Open until"} ${pretty(today.close)} today` };
  }
  // Shut for the day: look ahead for the next day with hours.
  for (let i = 1; i <= 7; i++) {
    const day = DAYS[(DAYS.indexOf(now.day) + i) % 7], next = hours.find((h) => h.day === day);
    if (next) return { state: "closed", text: `Opens at ${pretty(next.open)} ${i === 1 ? "tomorrow" : `on ${day}`}` };
  }
  return { state: "closed", text: "Closed for now" };
}
