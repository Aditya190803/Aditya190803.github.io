import { INVOICES, PLANS, TONES, advance, inr, lateMoney, planPrice, statusOf } from "./logic.js";

const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
/** A row of buttons where one is pressed. */
function picker(box, key, onPick) {
  box.addEventListener("click", (e) => {
    const b = e.target.closest(`[data-${key}]`); if (!b) return;
    box.querySelectorAll(`[data-${key}]`).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    onPick(b.dataset[key]);
  });
}

/* The desk: one invoice on the day it's sent, the day before it's due, and once it's paid */
const DAYS = {
  sent: { clock: "11:20", day: "26 Nov", say: "26 November: the invoice arrives on a clear desk." },
  due: { clock: "10:00", day: "9 Dec", say: "9 December: the invoice is buried, and the reminder is on Riya’s phone." },
  paid: { clock: "10:04", day: "9 Dec", say: "Riya paid ₹38,000, a day early." },
};
function show(state) {
  $("#hero").dataset.state = state;
  $("#clock").textContent = DAYS[state].clock;
  $("#day").textContent = DAYS[state].day;
  $("#say").textContent = DAYS[state].say;
  document.querySelectorAll("[data-view]").forEach((v) => { v.hidden = v.dataset.view !== state; });
  document.querySelectorAll("[data-go]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.go === state)));
}
picker($("#days"), "go", show);
$("#pay").addEventListener("click", () => { show("paid"); $("[data-go=paid]").focus({ preventScroll: true }); });

/* Your side: each press sends one reminder, then that client pays */
let list = INVOICES.map((x) => ({ ...x }));
function drawInvoices(changed) {
  $("#inv").replaceChildren(...list.map((x) => {
    const li = el("li", x.status + (changed === x.no ? " new" : ""));
    li.append(el("span", "no", `#${x.no}`), el("b", "cl", x.client), el("span", "st", statusOf(x)), el("span", "amt", inr(x.amount)));
    return li;
  }));
  const open = list.filter((x) => x.status !== "paid"), waiting = list.find((x) => x.status === "reminded");
  $("#owed").textContent = inr(open.reduce((s, x) => s + x.amount, 0));
  $("#owed-n").textContent = open.length === 1 ? "1 invoice" : `${open.length} invoices`;
  $("#step").textContent = waiting ? `See ${waiting.client} pay` : open.length ? "Send the next reminder" : "Start again";
}
$("#step").addEventListener("click", () => {
  const r = advance(list);
  list = r.list;
  drawInvoices(r.changed?.no);
  $("#step-msg").textContent = !r.changed ? "" : r.changed.status === "paid" ? `${r.changed.client} paid ${inr(r.changed.amount)}.` : `Reminder sent to ${r.changed.client}.`;
});
drawInvoices();

/* Words */
const say = (tone) => { $("#tone-text").textContent = TONES[tone]; };
picker($("#tones"), "tone", say);
say("friendly");

/* What arrives late */
const n = $("#c-n"), amt = $("#c-amt"), late = $("#c-late");
function calc() {
  $("#c-n-out").textContent = n.value;
  $("#c-amt-out").textContent = inr(Number(amt.value));
  $("#c-late-out").textContent = `${late.value}%`;
  const r = lateMoney(Number(n.value), Number(amt.value), Number(late.value));
  $("#c-result").textContent = inr(r.late);
  $("#c-sooner").textContent = inr(r.sooner);
}
[n, amt, late].forEach((x) => x.addEventListener("input", calc));
calc();

/* Pricing */
function drawPlans(bill) {
  $("#plans").replaceChildren(...PLANS.map((p) => {
    const price = planPrice(p, bill), card = el("article", "plan"), money = el("p", "price"), ul = el("ul");
    money.append(el("b", "", inr(price.amount)), el("span", "", ` a ${price.per}`));
    p.features.forEach((f) => ul.append(el("li", "", f)));
    card.append(el("h3", "", p.name), el("p", "muted", p.blurb), money, el("p", "muted", bill === "year" ? `Works out at ${inr(price.perMonth)} a month` : "Cancel any time"), ul);
    return card;
  }));
}
picker($("#bill"), "bill", drawPlans);
drawPlans("month");

/* Waitlist forms: nothing is sent in the demo */
document.querySelectorAll("[data-join]").forEach((form) => {
  form.noValidate = true;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.elements.email, msg = form.querySelector(".form-msg");
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
    email.setAttribute("aria-invalid", String(!ok));
    msg.className = `form-msg ${ok ? "ok" : "err"}`;
    msg.textContent = ok ? "You’re on the list. This is a demo, so nothing was saved or sent." : "That email looks incomplete. Try the form you@business.in.";
    if (ok) form.reset(); else email.focus();
  });
  // The buttons start disabled in the HTML, so without this script the forms can't send anything.
  form.querySelector("[type=submit]").disabled = false;
});

$("#theme").addEventListener("click", () => {
  const root = document.documentElement, dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("duesy-theme", root.dataset.theme); } catch {}
});

// Fetch the other two pictures of the desk once the page has settled, so changing days doesn't flash.
addEventListener("load", () => setTimeout(() => {
  const css = getComputedStyle(document.documentElement);
  for (const s of ["sent", "paid"]) {
    const m = /assets\/desk\/[a-z-]+\.webp/.exec(css.getPropertyValue(`--desk-${s}`));
    if (m) new Image().src = m[0];
  }
}, 1200));
