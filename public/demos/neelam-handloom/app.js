import { addToCart, filterProducts, orderId, setQty, totals, validPhone, validPin } from "./store.js";
import { swatch } from "./swatch.js";

const $ = (s) => document.querySelector(s);
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const CART_KEY = "nh-cart", ORDERS_KEY = "nh-orders";
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

let data, cart = read(CART_KEY, {});
const state = { q: "", category: "all", fabric: "all", maxPrice: Infinity, inStock: false, sort: "featured" };

function saveCart(next) { cart = next; write(CART_KEY, cart); renderCart(); }

function renderGrid() {
  const list = filterProducts(data.products, state);
  $("#results-h").textContent = `${list.length} ${list.length === 1 ? "piece" : "pieces"}`;
  const grid = $("#grid");
  if (!list.length) { grid.replaceChildren(el("li", { className: "empty", textContent: "Nothing matches those filters. Try clearing one." })); return; }
  grid.replaceChildren(...list.map((p) => {
    const li = el("li", { className: "tile" });
    const btn = el("button", { type: "button", className: "tile-btn" });
    btn.setAttribute("aria-label", `${p.name}, ${inr.format(p.price)}${p.stock ? "" : ", sold out"}`);
    btn.innerHTML = `<div class="img">${swatch(p.palette, p.pattern, p.id)}</div>`;
    if (!p.stock) btn.querySelector(".img").append(el("span", { className: "flag", textContent: "Sold out" }));
    else if (p.stock <= 3) btn.querySelector(".img").append(el("span", { className: "flag low", textContent: `Only ${p.stock} left` }));
    btn.append(el("span", { className: "meta", textContent: `${p.fabric} · ${p.colour}` }), el("span", { className: "name", textContent: p.name }), el("span", { className: "price", textContent: inr.format(p.price) }));
    btn.addEventListener("click", () => openProduct(p));
    li.append(btn);
    return li;
  }));
}

function openProduct(p) {
  $("#pd-img").innerHTML = swatch(p.palette, p.pattern, `pd-${p.id}`);
  $("#pd-meta").textContent = `${p.category} · ${p.fabric}`;
  $("#pd-name").textContent = p.name;
  $("#pd-price").textContent = `${inr.format(p.price)} · includes GST`;
  $("#pd-story").textContent = p.story;
  const inBag = cart[p.id] ?? 0, left = p.stock - inBag;
  $("#pd-stock").textContent = !p.stock ? "Sold out. Each piece is woven to order, so it may come back." : left <= 0 ? "You have all of them in your bag." : `${left} available${inBag ? ` (${inBag} in your bag)` : ""}.`;
  const qty = $("#pd-qty"); qty.max = Math.max(1, left); qty.value = 1; qty.disabled = left <= 0;
  const add = $("#pd-add"); add.disabled = left <= 0;
  add.onclick = () => { saveCart(addToCart(cart, p, Math.max(1, Number(qty.value) || 1))); $("#product").close(); openCart(); };
  $("#product").showModal();
}

function renderCart() {
  const t = totals(cart, data.products, data);
  $("#cart-count").textContent = t.count;
  $("#ship-note").textContent = t.count === 0 ? "" : t.toFreeShipping > 0 ? `Add ${inr.format(t.toFreeShipping)} more for free shipping.` : "Your order ships free.";
  $("#lines").replaceChildren(...(t.lines.length ? t.lines.map(({ product: p, qty, amount }) => {
    const li = el("li");
    li.innerHTML = `<div class="thumb">${swatch(p.palette, p.pattern, `c-${p.id}`)}</div>`;
    const info = el("div", { className: "info" }, el("b", { textContent: p.name }), el("span", { className: "muted", textContent: inr.format(p.price) }));
    const q = el("input", { type: "number", min: 0, max: p.stock, value: qty, className: "q" });
    q.setAttribute("aria-label", `Quantity of ${p.name}`);
    q.addEventListener("change", () => saveCart(setQty(cart, p, Number(q.value) || 0)));
    const rm = el("button", { type: "button", className: "text-btn", textContent: "Remove" });
    rm.addEventListener("click", () => saveCart(setQty(cart, p, 0)));
    li.append(info, el("div", { className: "q-wrap" }, q, rm), el("span", { className: "amt", textContent: inr.format(amount) }));
    return li;
  }) : [el("li", { className: "empty", textContent: "Your bag is empty." })]));
  $("#sum").innerHTML = "";
  if (t.count) [["Subtotal", t.subtotal], ["Shipping", t.shipping], ["Total", t.total]].forEach(([k, v]) => $("#sum").append(el("dt", { textContent: k }), el("dd", { textContent: v === 0 && k === "Shipping" ? "Free" : inr.format(v) })));
  $("#to-checkout").disabled = !t.count;
  $("#co-total").textContent = `To pay on delivery: ${inr.format(t.total)}`;
}

function openCart() { renderCart(); $("#cart").showModal(); }

function setupCheckout() {
  $("#to-checkout").addEventListener("click", () => { $("#cart").close(); $("#co-msg").textContent = ""; $("#checkout").showModal(); });
  const form = $("#co-form");
  form.addEventListener("change", (e) => { if (e.target.name === "pay") $("#co-total").textContent = `${e.target.value === "cod" ? "To pay on delivery" : "To pay now"}: ${inr.format(totals(cart, data.products, data).total)}`; });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements, msg = $("#co-msg");
    const checks = [[f.name, f.name.value.trim().length > 1, "Please enter your name."], [f.phone, validPhone(f.phone.value), "Please enter a 10-digit Indian mobile number."], [f.address, f.address.value.trim().length > 5, "Please enter your address."], [f.city, f.city.value.trim().length > 1, "Please enter your city."], [f.pin, validPin(f.pin.value), "PIN codes are six digits and don't start with 0."]];
    checks.forEach(([input, ok]) => input.setAttribute("aria-invalid", String(!ok)));
    const bad = checks.find(([, ok]) => !ok);
    if (bad) { msg.className = "form-msg err"; msg.textContent = bad[2]; bad[0].focus(); return; }
    const t = totals(cart, data.products, data);
    const order = { id: orderId(), placedAt: Date.now(), name: f.name.value.trim(), city: f.city.value.trim(), pay: form.elements.pay.value, total: t.total, items: t.lines.map((l) => ({ id: l.product.id, name: l.product.name, qty: l.qty })) };
    write(ORDERS_KEY, [order, ...read(ORDERS_KEY, [])].slice(0, 10));
    saveCart({});
    form.reset();
    $("#checkout").close();
    $("#done-text").textContent = `Thank you, ${order.name}. Your order ${order.id} for ${inr.format(order.total)} is saved in this browser only. A real store would send an SMS and email now.`;
    $("#done-track").href = `track.html?order=${encodeURIComponent(order.id)}`;
    $("#done").showModal();
  });
}

function setupFilters() {
  const cats = ["all", ...new Set(data.products.map((p) => p.category))];
  $("#f-category").replaceChildren(...cats.map((c) => {
    const b = el("button", { type: "button", className: "chip", textContent: c === "all" ? "All" : c });
    b.setAttribute("aria-pressed", String(c === "all"));
    b.addEventListener("click", () => { state.category = c; document.querySelectorAll("#f-category .chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); renderGrid(); });
    return b;
  }));
  [...new Set(data.products.map((p) => p.fabric))].sort().forEach((f) => $("#f-fabric").append(new Option(f, f)));
  const price = $("#f-price"), out = $("#price-out");
  const syncPrice = () => { const v = Number(price.value); state.maxPrice = v >= Number(price.max) ? Infinity : v; out.textContent = state.maxPrice === Infinity ? "any" : inr.format(v); };
  syncPrice();
  price.addEventListener("input", () => { syncPrice(); renderGrid(); });
  $("#f-fabric").addEventListener("change", (e) => { state.fabric = e.target.value; renderGrid(); });
  $("#f-stock").addEventListener("change", (e) => { state.inStock = e.target.checked; renderGrid(); });
  $("#f-sort").addEventListener("change", (e) => { state.sort = e.target.value; renderGrid(); });
  $("#q").addEventListener("input", (e) => { state.q = e.target.value; renderGrid(); });
  $("#search-form").addEventListener("submit", (e) => e.preventDefault());
  $("#f-reset").addEventListener("click", () => {
    Object.assign(state, { q: "", category: "all", fabric: "all", maxPrice: Infinity, inStock: false });
    $("#q").value = ""; $("#f-fabric").value = "all"; $("#f-stock").checked = false; price.value = price.max; syncPrice();
    document.querySelectorAll("#f-category .chip").forEach((x, i) => x.setAttribute("aria-pressed", String(i === 0)));
    renderGrid();
  });
}

document.addEventListener("click", (e) => {
  if (e.target.matches("[data-close]")) e.target.closest("dialog").close();
  if (e.target instanceof HTMLDialogElement) e.target.close(); // click on the backdrop
});
$("#cart-open").addEventListener("click", openCart);
$("#year").textContent = new Date().getFullYear();

fetch("data/products.json").then((r) => r.json()).then((d) => {
  data = d;
  // Drop anything in a saved bag that no longer exists or is now out of stock.
  cart = Object.fromEntries(Object.entries(cart).filter(([id, q]) => { const p = d.products.find((x) => x.id === id); return p && p.stock > 0 && q > 0; }).map(([id, q]) => [id, Math.min(q, d.products.find((x) => x.id === id).stock)]));
  setupFilters(); setupCheckout(); renderGrid(); renderCart();
}).catch((err) => { console.error(err); $("#results-h").textContent = "The catalogue didn't load. Please refresh."; });
