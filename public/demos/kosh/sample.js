// A made-up six-month savings account statement, in the CSV shape most Indian banks export.
// Everything here is fictional; account numbers and names are invented.

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
const pad = (n) => String(n).padStart(2, "0");

export function sampleCSV() {
  const r = rng(42);
  const rows = [];
  const add = (y, m, d, narr, debit, credit) => rows.push({ date: `${pad(d)}/${pad(m)}/${y}`, narr, debit, credit });
  const pick = (a) => a[Math.floor(r() * a.length)];
  for (const [y, m] of [[2026, 7], [2026, 8], [2026, 9], [2026, 10], [2026, 11], [2026, 12]]) {
    add(y, m, 1, "NEFT-SAL-ACME DESIGN STUDIO-SALARY FOR " + ["JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][m - 7], 0, 96500);
    add(y, m, 3, "UPI/402911876512/Landlord Rent/rentpay@ybl/House rent", 28000, 0);
    add(y, m, 5, "ACH/BAJAJ FINANCE LTD/EMI 06 OF 12", 4250, 0);
    add(y, m, 7, "ACH/GROWW/SIP MIRAE ASSET LARGE CAP", 10000, 0);
    add(y, m, 9, "UPI/40" + (9000000000 + m) + "/NETFLIX/netflix@hdfc/Subscription", 649, 0);
    add(y, m, 11, "UPI/40" + (9100000000 + m) + "/SPOTIFY INDIA/spotify@icici/Premium", 119, 0);
    add(y, m, 14, "BBPS/ADANI ELECTRICITY MUMBAI/" + (1000 + m), Math.round(1400 + r() * 900), 0);
    add(y, m, 15, "UPI/40" + (9200000000 + m) + "/AIRTEL/airtelpayments@airtel/Broadband", 999, 0);
    const food = 9 + Math.floor(r() * 6);
    for (let i = 0; i < food; i++) add(y, m, 1 + Math.floor(r() * 28), `UPI/41${Math.floor(r() * 1e10)}/${pick(["SWIGGY", "ZOMATO", "BLUE TOKAI CAFE", "THEOBROMA BAKERY", "SWIGGY"])}/pay@upi/Order`, Math.round(180 + r() * 900), 0);
    const groc = 4 + Math.floor(r() * 3);
    for (let i = 0; i < groc; i++) add(y, m, 1 + Math.floor(r() * 28), `UPI/42${Math.floor(r() * 1e10)}/${pick(["BLINKIT", "ZEPTO", "BIGBASKET", "DMART READY"])}/pay@upi/Groceries`, Math.round(350 + r() * 1800), 0);
    const rides = 6 + Math.floor(r() * 6);
    for (let i = 0; i < rides; i++) add(y, m, 1 + Math.floor(r() * 28), `UPI/43${Math.floor(r() * 1e10)}/${pick(["UBER INDIA", "RAPIDO", "OLA", "MUMBAI METRO ONE"])}/pay@upi/Ride`, Math.round(60 + r() * 420), 0);
    const shop = 1 + Math.floor(r() * 3);
    for (let i = 0; i < shop; i++) add(y, m, 1 + Math.floor(r() * 28), `POS 4721XXXXXXXX9012 ${pick(["AMAZON PAY INDIA", "MYNTRA DESIGNS", "DECATHLON SPORTS", "FLIPKART INTERNET"])}`, Math.round(600 + r() * 4200), 0);
    if (r() < 0.6) add(y, m, 18 + Math.floor(r() * 8), "ATM WDL/NWD/BANDRA WEST MUMBAI", 2000 + 1000 * Math.floor(r() * 3), 0);
    if (r() < 0.5) add(y, m, 10 + Math.floor(r() * 15), `UPI/44${Math.floor(r() * 1e10)}/APOLLO PHARMACY/apollo@hdfc/Medicines`, Math.round(200 + r() * 1300), 0);
    add(y, m, 20 + Math.floor(r() * 6), `UPI/45${Math.floor(r() * 1e10)}/ANIKET JOSHI/aniket@okaxis/Dinner split`, Math.round(400 + r() * 1200), 0);
    if (r() < 0.4) add(y, m, 12 + Math.floor(r() * 10), `IMPS/P2A/${Math.floor(r() * 1e9)}/MOM/Transfer`, 5000, 0);
  }
  if (true) add(2026, 10, 24, "UPI/46123456789/INDIGO/indigo@icici/Diwali flight BOM-JAI", 11480, 0);
  if (true) add(2026, 11, 2, "REFUND/AMAZON PAY INDIA/ORDER 402-11", 0, 1299);
  rows.sort((a, b) => a.date.split("/").reverse().join("").localeCompare(b.date.split("/").reverse().join("")));
  let bal = 41250;
  const lines = [
    "Kosh Demo Bank,,,,,",
    "Statement of account for: RIYA SHAH (fictional),,,,,",
    "Account no: XXXXXXXX0000,,,,,",
    ",,,,,",
    "Txn Date,Narration,Chq./Ref.No.,Withdrawal Amt.,Deposit Amt.,Closing Balance",
  ];
  for (const x of rows) { bal += x.credit - x.debit; lines.push([x.date, `"${x.narr}"`, "", x.debit ? x.debit.toFixed(2) : "", x.credit ? x.credit.toFixed(2) : "", bal.toFixed(2)].join(",")); }
  return lines.join("\n");
}
