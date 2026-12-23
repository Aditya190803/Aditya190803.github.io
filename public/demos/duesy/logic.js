// Pure helpers for the Duesy landing page, tested with `npm test`.

export const inr = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export const PLANS = [
  { id: "starter", name: "Starter", month: 499, blurb: "For freelancers getting started.", features: ["Up to 30 invoices a month", "Email reminders", "UPI pay links", "1 user"] },
  { id: "growth", name: "Growth", month: 1499, blurb: "For studios and small teams.", features: ["Up to 300 invoices a month", "WhatsApp and email reminders", "Hindi and English templates", "Client payment scores", "3 users"], popular: true },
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
  friendly: "Hi Riya! Just a friendly nudge that invoice #1042 for ₹38,000 is due tomorrow. You can pay in a tap here: duesy.in/p/1042. Thanks so much!",
  firm: "Hi Riya, invoice #1042 for ₹38,000 is now 7 days overdue. Please pay today using this link: duesy.in/p/1042.",
  formal: "Dear Ms. Shah, this is a reminder that invoice #1042 for ₹38,000 was due on 12 March. Kindly arrange payment at duesy.in/p/1042. Regards, Studio Kite.",
};

/** Sample invoices for the animated app preview. All names are made up. */
export const INVOICES = [
  { no: 1042, client: "Mehra Traders", amount: 38000, status: "due", days: 1 },
  { no: 1039, client: "Blue Fern Cafe", amount: 12500, status: "late", days: 9 },
  { no: 1036, client: "Okra Design", amount: 74000, status: "due", days: 3 },
  { no: 1031, client: "Studio Kite", amount: 21000, status: "paid", days: 0 },
  { no: 1028, client: "Nila Exports", amount: 56400, status: "paid", days: 0 },
];

/** One tick of the preview: pay an invoice that was reminded, otherwise remind the next unpaid one. */
export function advance(list) {
  const order = ["late", "due", "reminded", "paid"];
  const reminded = list.findIndex((x) => x.status === "reminded");
  const i = reminded !== -1 ? reminded : list.findIndex((x) => x.status !== "paid");
  if (i === -1) return { list: INVOICES.map((x) => ({ ...x })), changed: null };
  const next = list[i].status === "reminded" ? "paid" : "reminded";
  const out = list.map((x, j) => (j === i ? { ...x, status: next } : x));
  return { list: out.sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status)), changed: { ...list[i], status: next } };
}
