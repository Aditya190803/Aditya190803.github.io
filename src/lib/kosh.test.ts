import { describe, expect, it } from "vitest";
// The demos are plain JavaScript.
import { parseCSV } from "../../public/demos/kosh/analyse.js";
import { layout, monthOf } from "../../public/demos/kosh/layout.js";
import { sampleCSV } from "../../public/demos/kosh/sample.js";

type Block = { name: string; value: number; w: number; h: number; x: number; y: number };
type Group = { id: string; total: number; blocks: Block[] };
const { rows } = parseCSV(sampleCSV());

describe("kosh month map", () => {
  it("accounts for every rupee that came in", () => {
    for (const ym of ["2026-07", "2026-10", "2026-12"]) {
      const m = monthOf(rows, ym);
      expect(m.groups.reduce((t, g) => t + g.total, 0)).toBeCloseTo(m.came);
    }
  });

  it("draws every block to the same scale, inside the box", () => {
    for (const [w, h] of [[1440, 560], [390, 640]]) {
      const m = monthOf(rows, "2026-12");
      const blocks = layout(m, w, h).flatMap((g: Group) => g.blocks) as Block[];
      expect(blocks.length).toBeGreaterThan(5);
      for (const b of blocks) {
        expect((b.w * b.h) / (w * h)).toBeCloseTo(b.value / m.total, 4);
        expect(b.x + b.w).toBeLessThanOrEqual(w + 0.01);
        expect(b.y + b.h).toBeLessThanOrEqual(h + 0.01);
      }
    }
  });

  it("says so when more went out than came in, and keeps tiny groups big enough to press", () => {
    const { rows: few } = parseCSV("Date,Description,Debit,Credit\n01/12/2026,SALARY,,1000\n02/12/2026,NETFLIX,2,\n03/12/2026,UPI/123457/SWIGGY/x,1500,");
    const m = monthOf(few, "2026-12");
    expect(m.short).toBe(502);
    expect(layout(m, 390, 640).map((g: Group) => g.id)).toEqual(["fixed", "day"]);
    const heights = layout(m, 390, 640).map((g: Group) => Math.round(g.blocks[0].h));
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
  });

  it("keeps what is left over when a tiny investment joins its block", () => {
    const { rows: few } = parseCSV("Date,Description,Debit,Credit\n01/12/2026,SALARY,,1000\n02/12/2026,ZERODHA,1,");
    const [keep] = layout(monthOf(few, "2026-12"), 390, 640);
    expect(keep.blocks).toHaveLength(1);
    expect(keep.blocks[0]).toMatchObject({ id: "left", name: "Left over and invested", value: 1000 });
  });

  it("reads Dr before or after a signed amount as money out", () => {
    const { rows: few } = parseCSV("Date,Description,Amount\n01/01/2026,SWIGGY,Dr 500.00\n02/01/2026,ZOMATO,₹250.00 Dr\n03/01/2026,SALARY,1000 Cr");
    expect(few.map((r: { debit: number; credit: number }) => r.debit - r.credit)).toEqual([500, 250, -1000]);
  });
});
