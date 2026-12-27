// Pure helpers for the Duesy landing page, tested with `npm test`.

export const inr = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export const PLANS = [
  { id: "starter", name: "Starter", month: 499, blurb: "For freelancers getting started.", features: ["Up to 30 invoices a month", "Email reminders", "UPI pay links", "1 user"] },
  { id: "growth", name: "Growth", month: 1499, blurb: "For studios and small teams.", features: ["Up to 300 invoices a month", "WhatsApp and email reminders", "Hindi and English templates", "Client payment scores", "3 users"] },
  { id: "scale", name: "Scale", month: 3999, blurb: "For wholesalers with many accounts.", features: ["Unlimited invoices", "Everything in Growth", "Ageing and GST reports", "Priority support", "10 users"] },
];

/** Price shown on a plan card. Yearly billing charges 10 months for 12. */
export function planPrice(plan, bill) {
  if (bill === "year") return { amount: plan.month * 10, per: "year", perMonth: Math.round((plan.month * 10) / 12) };
  return { amount: plan.month, per: "month", perMonth: plan.month };
}

/** The illustration in the calculator: money paid late each month, and a quarter of it a week sooner. */
export function lateMoney(invoices, average, latePct) {
  const late = Math.round(invoices * average * (latePct / 100));
  return { late, sooner: Math.round(late / 4) };
}

export const TONES = {
  friendly: "Hi Riya! Just a nudge that invoice 1042 for ₹38,000 is due tomorrow. You can pay in a tap at duesy.in/p/1042. Thank you!",
  firm: "Hi Riya, invoice 1042 for ₹38,000 is now 7 days overdue. Please pay it today at duesy.in/p/1042.",
  formal: "Dear Riya Mehra, invoice 1042 for ₹38,000 was due on 10 December. Kindly arrange payment at duesy.in/p/1042. Regards, Studio Kite.",
};

/** Sample invoices for the list. All names are made up. */
export const INVOICES = [
  { no: 1042, client: "Mehra Traders", amount: 38000, status: "due", days: 1 },
  { no: 1039, client: "Blue Fern Cafe", amount: 12500, status: "late", days: 9 },
  { no: 1036, client: "Okra Design", amount: 74000, status: "due", days: 3 },
  { no: 1031, client: "Harbour Prints", amount: 21000, status: "paid", days: 0 },
  { no: 1028, client: "Nila Exports", amount: 56400, status: "paid", days: 0 },
];

/** One step of the list: a client who was reminded pays, otherwise the most overdue invoice gets a reminder. */
export function advance(list) {
  const i = ["reminded", "late", "due"].reduce((found, status) => (found !== -1 ? found : list.findIndex((x) => x.status === status)), -1);
  if (i === -1) return { list: INVOICES.map((x) => ({ ...x })), changed: null };
  const next = { ...list[i], status: list[i].status === "reminded" ? "paid" : "reminded" };
  return { list: list.map((x, j) => (j === i ? next : x)), changed: next };
}

/** What the list says about an invoice. */
export function statusOf(x) {
  if (x.status === "late") return `${x.days} days late`;
  if (x.status === "due") return x.days === 1 ? "Due tomorrow" : `Due in ${x.days} days`;
  return x.status === "reminded" ? "Reminder sent" : "Paid";
}
