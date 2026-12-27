import { describe, expect, it } from "vitest";
import { INVOICES, PLANS, advance, lateMoney, planPrice, statusOf } from "../../public/demos/duesy/logic.js";

describe("Duesy's page", () => {
  it("reminds a client first, then shows that client paying", () => {
    const first = advance(INVOICES);
    expect(first.changed).toMatchObject({ client: "Blue Fern Cafe", status: "reminded" });
    const second = advance(first.list);
    expect(second.changed).toMatchObject({ client: "Blue Fern Cafe", status: "paid" });
    expect(INVOICES.find((x) => x.no === 1039)?.status).toBe("late");
  });

  it("starts again once everything is paid", () => {
    let list = INVOICES;
    for (let i = 0; i < 6; i++) list = advance(list).list;
    expect(list.every((x) => x.status === "paid")).toBe(true);
    expect(advance(list)).toMatchObject({ changed: null, list: INVOICES });
  });

  it("charges ten months for a year and works out what arrives late", () => {
    expect(planPrice(PLANS[0], "year")).toEqual({ amount: 4990, per: "year", perMonth: 416 });
    expect(lateMoney(40, 30000, 35)).toEqual({ late: 420000, sooner: 105000 });
  });

  it("says when an invoice is due in plain words", () => {
    expect(INVOICES.map((x) => statusOf(x))).toEqual(["Due tomorrow", "9 days late", "Due in 3 days", "Paid", "Paid"]);
  });
});
