import { orderStage } from "./store.js";

const $ = (s) => document.querySelector(s);
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const orders = (() => { try { return JSON.parse(localStorage.getItem("nh-orders")) ?? []; } catch { return []; } })();

function show(id) {
  const box = $("#result");
  const o = orders.find((x) => x.id.toUpperCase() === id.trim().toUpperCase());
  if (!o) { box.innerHTML = `<p class="form-msg err">We couldn't find that order in this browser. Orders in this demo are stored on the device that placed them.</p>`; return; }
  const { stages, at } = orderStage(o.placedAt);
  box.innerHTML = "";
  const h = document.createElement("h2"); h.textContent = `${o.id} · ${inr.format(o.total)}`;
  const p = document.createElement("p"); p.className = "muted";
  p.textContent = `${o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}. Delivering to ${o.city}. ${o.pay === "cod" ? "Cash on delivery." : "Paid by UPI."}`;
  const ol = document.createElement("ol"); ol.className = "timeline";
  stages.forEach((s, i) => { const li = document.createElement("li"); li.textContent = s; li.className = i < at ? "done" : i === at ? "now" : ""; if (i === at) li.setAttribute("aria-current", "step"); ol.append(li); });
  const note = document.createElement("p"); note.className = "muted small"; note.textContent = "In this demo the status moves on with time since the order was placed. A real store reads it from the courier.";
  box.append(h, p, ol, note);
}

$("#track-form").addEventListener("submit", (e) => { e.preventDefault(); show($("#oid").value); history.replaceState(null, "", `?order=${encodeURIComponent($("#oid").value.trim())}`); });
const initial = new URLSearchParams(location.search).get("order");
if (initial) { $("#oid").value = initial; show(initial); }
if (orders.length) {
  $("#recent").innerHTML = "<h2>Orders placed in this browser</h2>";
  const ul = document.createElement("ul");
  orders.forEach((o) => { const li = document.createElement("li"); const b = document.createElement("button"); b.type = "button"; b.className = "text-btn"; b.textContent = `${o.id} · ${new Date(o.placedAt).toLocaleDateString("en-IN")} · ${inr.format(o.total)}`; b.addEventListener("click", () => { $("#oid").value = o.id; show(o.id); }); li.append(b); ul.append(li); });
  $("#recent").append(ul);
}
