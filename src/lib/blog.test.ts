import { describe, expect, it } from "vitest";
import { getPosts, parseFrontMatter, readingMinutes } from "./blog";

describe("blog", () => {
  it("parses front matter and keeps the body", () => {
    const { data, body } = parseFrontMatter("---\ntitle: Hello: world\ndate: 2026-12-19\ndraft: false\n---\n\n# Body");
    expect(data).toEqual({ title: "Hello: world", date: "2026-12-19", draft: "false" });
    expect(body.trim()).toBe("# Body");
  });

  it("works without front matter", () => {
    expect(parseFrontMatter("just text").data).toEqual({});
  });

  it("estimates reading time, at least one minute", () => {
    expect(readingMinutes("one two")).toBe(1);
    expect(readingMinutes(Array(660).fill("word").join(" "))).toBe(3);
  });

  it("loads the posts in content/blog, newest first, with titles and html", () => {
    const posts = getPosts();
    expect(posts.length).toBeGreaterThan(0);
    for (const p of posts) {
      expect(p.title).not.toBe(`${p.slug}.md`);
      expect(p.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.html).toContain("<p>");
    }
    expect([...posts].sort((a, b) => b.date.localeCompare(a.date))).toEqual(posts);
  });
});
