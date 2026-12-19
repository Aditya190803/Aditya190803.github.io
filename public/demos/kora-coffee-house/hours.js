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

/** Current day and minute in Mumbai, whatever the visitor's own time zone. */
export function mumbaiNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", weekday: "long", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  return { day: get("weekday"), minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")) };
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
