import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { caseStudies } from "./caseStudies";
import { services } from "./data";

describe("case studies", () => {
  it("each points at a demo that exists in /public", () => {
    for (const c of caseStudies) {
      expect(fs.existsSync(path.join(process.cwd(), "public", c.demo))).toBe(true);
      for (const p of c.demoPages ?? []) expect(fs.existsSync(path.join(process.cwd(), "public", p.href))).toBe(true);
    }
  });

  it("each matches a service on the home page", () => {
    const titles = services.map((s) => s.title);
    for (const c of caseStudies) expect(titles).toContain(c.service);
  });

  it("every demo says it is a demo of a fictional business", () => {
    for (const c of caseStudies) {
      const html = fs.readFileSync(path.join(process.cwd(), "public", c.demo), "utf8");
      expect(html).toMatch(/demo-bar/);
      expect(html.toLowerCase()).toMatch(/fictional/);
      expect(html).toContain(`/work/${c.slug}`);
    }
  });
});
