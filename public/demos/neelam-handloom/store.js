// Pure store logic: filtering, cart maths and order ids. No DOM, so `npm test` can cover it.

/** Filter and sort the catalogue. Every filter is optional. */
export function filterProducts(products, { q = "", category = "all", fabric = "all", maxPrice = Infinity, inStock = false, sort = "featured" } = {}) {
  const needle = q.trim().toLowerCase();
  const list = products.filter((p) =>
    (category === "all" || p.category === category) &&
    (fabric === "all" || p.fabric === fabric) &&
    p.price <= maxPrice &&
    (!inStock || p.stock > 0) &&
    (!needle || `${p.name} ${p.fabric} ${p.colour} ${p.category}`.toLowerCase().includes(needle)));
  const by = { "price-asc": (a, b) => a.price - b.price, "price-desc": (a, b) => b.price - a.price, name: (a, b) => a.name.localeCompare(b.name) }[sort];
  return by ? [...list].sort(by) : list;
}

/** Add `qty` of a product, never past what is in stock. Returns a new cart. */
export function addToCart(cart, product, qty = 1) {
  const have = cart[product.id] ?? 0;
  const next = Math.min(product.stock, have + qty);
  if (next <= 0) { const { [product.id]: _, ...rest } = cart; return rest; }
  return { ...cart, [product.id]: next };
}

export function setQty(cart, product, qty) {
  return addToCart({ ...cart, [product.id]: 0 }, product, qty);
}

/** Line items, subtotal, shipping and total. Prices already include GST. */
export function totals(cart, products, { freeShippingOver, shipping }) {
  const lines = Object.entries(cart)
    .map(([id, qty]) => ({ product: products.find((p) => p.id === id), qty }))
    .filter((l) => l.product && l.qty > 0)
    .map((l) => ({ ...l, amount: l.product.price * l.qty }));
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const ship = subtotal === 0 || subtotal >= freeShippingOver ? 0 : shipping;
  return { lines, count: lines.reduce((s, l) => s + l.qty, 0), subtotal, shipping: ship, total: subtotal + ship, toFreeShipping: Math.max(0, freeShippingOver - subtotal) };
}

export const validPin = (pin) => /^[1-9][0-9]{5}$/.test(String(pin).trim());
export const validPhone = (phone) => /^(\+91[\s-]?)?[6-9][0-9]{9}$/.test(String(phone).replace(/\s/g, ""));

/** Short, readable order id like NH-7K2Q9. */
export function orderId(rand = Math.random) {
  const abc = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  return "NH-" + Array.from({ length: 5 }, () => abc[Math.floor(rand() * abc.length)]).join("");
}

/** Where a demo order is "now", from how long ago it was placed. */
export function orderStage(placedAt, now = Date.now()) {
  const hours = (now - placedAt) / 36e5;
  const stages = ["Order placed", "Packed by the weaver", "Shipped", "Out for delivery", "Delivered"];
  const at = hours < 2 ? 0 : hours < 24 ? 1 : hours < 72 ? 2 : hours < 96 ? 3 : 4;
  return { stages, at };
}
