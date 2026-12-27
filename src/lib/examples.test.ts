import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { examples } from "./examples";
import { services } from "./data";

describe("examples", () => {
  it("each points at a demo that exists in /public", () => {
    for (const e of examples) {
      expect(fs.existsSync(path.join(process.cwd(), "public", e.demo))).toBe(true);
      expect(fs.existsSync(path.join(process.cwd(), "public", e.cover))).toBe(true);
      for (const p of e.demoPages ?? []) expect(fs.existsSync(path.join(process.cwd(), "public", p.href))).toBe(true);
    }
  });

  it("each matches a service on the home page", () => {
    const titles = services.map((s) => s.title);
    for (const e of examples) expect(titles).toContain(e.service);
  });

  it("every demo says it is an example and links back to its page", () => {
    for (const e of examples) {
      const html = fs.readFileSync(path.join(process.cwd(), "public", e.demo), "utf8");
      expect(html).toMatch(/demo-bar/);
      expect(html).toMatch(/Example (project|landing page|website)/);
      expect(html).toContain(`/examples/${e.slug}`);
    }
  });
});
