import { startTrail } from "./trail.js";
import { INVOICES, PLANS, TONES, advance, inr, lateMoney, planPrice } from "./logic.js";

const $ = (s) => document.querySelector(s);
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const LABEL = { due: "Due soon", late: "Overdue", reminded: "Reminder sent", paid: "Paid" };

/* Animated app preview */
let list = INVOICES.map((x) => ({ ...x }));
function drawInvoices(highlight) {
  $("#inv").innerHTML = "";
  for (const x of list) {
    const li = document.createElement("li");
    li.className = `row ${x.status}${highlight === x.no ? " flash" : ""}`;
    li.innerHTML = `<span class="no"></span><span class="cl"></span><span class="amt"></span><span class="st"></span>`;
    li.querySelector(".no").textContent = `#${x.no}`;
    li.querySelector(".cl").textContent = x.client;
    li.querySelector(".amt").textContent = inr(x.amount);
    li.querySelector(".st").textContent = x.status === "late" ? `${x.days} days late` : LABEL[x.status];
    $("#inv").append(li);
  }
  const out = list.filter((x) => x.status !== "paid").reduce((s, x) => s + x.amount, 0);
  $("#kpi-out").textContent = inr(out + 290000);
}
function tick() {
  const r = advance(list);
  list = r.list;
  drawInvoices(r.changed?.no);
  const toast = $("#toast");
  if (r.changed?.status === "reminded") {
    $("#toast-text").textContent = `Hi, a gentle reminder that invoice #${r.changed.no} for ${inr(r.changed.amount)} is due. Pay by UPI: duesy.in/p/${r.changed.no}`;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
  }
  if (r.changed?.status === "paid") {
    const k = $("#kpi-in");
    k.textContent = inr(Number(k.textContent.replace(/[^\d]/g, "")) + r.changed.amount);
    k.classList.remove("bump"); void k.offsetWidth; k.classList.add("bump");
  }
}
drawInvoices();
if (!reduce) setInterval(tick, 2600);

/* Tone switcher */
const toneText = $("#tone-text");
toneText.textContent = TONES.friendly;
document.querySelector(".tone").addEventListener("click", (e) => {
  const b = e.target.closest("[data-tone]"); if (!b) return;
  document.querySelectorAll("[data-tone]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  toneText.textContent = TONES[b.dataset.tone];
});

/* Calculator */
const n = $("#c-n"), amt = $("#c-amt"), late = $("#c-late");
function calc() {
  $("#c-n-out").textContent = n.value;
  $("#c-amt-out").textContent = inr(Number(amt.value));
  $("#c-late-out").textContent = `${late.value}%`;
  const r = lateMoney(Number(n.value), Number(amt.value), Number(late.value));
  $("#c-result").textContent = inr(r.late);
  $("#c-sooner").textContent = inr(r.sooner);
}
[n, amt, late].forEach((el) => el.addEventListener("input", calc));
calc();

/* Pricing */
let bill = "month";
function drawPlans() {
  $("#plans").innerHTML = "";
  for (const p of PLANS) {
    const price = planPrice(p, bill);
    const card = document.createElement("article");
    card.className = `plan${p.popular ? " popular" : ""}`;
    card.innerHTML = `${p.popular ? '<span class="tag">Most teams pick this</span>' : ""}<h3></h3><p class="muted blurb"></p><p class="price"><b></b><span></span></p><p class="per muted"></p><ul></ul><a class="btn ${p.popular ? "btn-lime" : "btn-ghost"}" href="#join">Join the waitlist</a>`;
    card.querySelector("h3").textContent = p.name;
    card.querySelector(".blurb").textContent = p.blurb;
    card.querySelector(".price b").textContent = inr(price.amount);
    card.querySelector(".price span").textContent = ` / ${price.per}`;
    card.querySelector(".per").textContent = bill === "year" ? `${inr(price.perMonth)} a month, billed yearly` : "Billed monthly, cancel anytime";
    for (const f of p.features) { const li = document.createElement("li"); li.textContent = f; card.querySelector("ul").append(li); }
    $("#plans").append(card);
  }
}
document.querySelector(".bill").addEventListener("click", (e) => {
  const b = e.target.closest("[data-bill]"); if (!b) return;
  bill = b.dataset.bill;
  document.querySelectorAll("[data-bill]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  drawPlans();
});
drawPlans();

/* Waitlist forms: nothing is sent in the demo */
document.querySelectorAll("[data-join]").forEach((form) => {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.elements.email, msg = form.querySelector(".form-msg");
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
    email.setAttribute("aria-invalid", String(!ok));
    if (!ok) { msg.className = "form-msg err"; msg.textContent = "Please enter a valid email address."; email.focus(); return; }
    msg.className = "form-msg ok";
    msg.textContent = "You're on the list. (Demo only: nothing was saved or sent.)";
    form.reset();
  });
  // The buttons start disabled in the HTML, so without this script the forms can't send anything.
  form.querySelector("[type=submit]").disabled = false;
});

/* Reveal on scroll */
const io = "IntersectionObserver" in window && !reduce ? new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
document.querySelectorAll("section > h2, .steps li, .feat, .plan-wrap, .calc-box, .faq-list").forEach((el) => { if (io) { el.classList.add("rv"); io.observe(el); } });
$("#year").textContent = new Date().getFullYear();
startTrail();
