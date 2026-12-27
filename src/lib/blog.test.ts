import { describe, expect, it } from "vitest";
import { getPosts, renderMarkdown, parseFrontMatter, readingMinutes, SLUG, validDate } from "./blog";

describe("blog", () => {
  it("parses front matter and keeps the body", () => {
    const { data, body } = parseFrontMatter("---\ntitle: Hello: world\ndate: 2026-12-19\ndraft: false\n---\n\n# Body");
    expect(data).toEqual({ title: "Hello: world", date: "2026-12-19", draft: "false" });
    expect(body.trim()).toBe("# Body");
  });

  it("removes quotes only when they wrap the whole value", () => {
    const { data } = parseFrontMatter('---\ntitle: Working with "draft"\nsummary: "All of it"\n---\n');
    expect(data).toEqual({ title: 'Working with "draft"', summary: "All of it" });
  });

  it("only accepts filenames that make clean web addresses", () => {
    expect(SLUG.test("my-first-post")).toBe(true);
    expect(SLUG.test("why-next#routing")).toBe(false);
    expect(SLUG.test("R&D")).toBe(false);
    expect(getPosts().every((p) => SLUG.test(p.slug))).toBe(true);
  });

  it("reads front matter after a byte-order mark", () => {
    expect(parseFrontMatter("\uFEFF---\ndraft: true\n---\nBody").data.draft).toBe("true");
  });

  it("only accepts real dates", () => {
    expect(validDate("2026-12-19")).toBe(true);
    expect(validDate("2026-13-01")).toBe(false);
    expect(validDate("2026-02-30")).toBe(false);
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
  it("gives repeated headings their own ids, starting afresh for each post", () => {
    const html = renderMarkdown("## Setup\n\n## Setup\n\n## Setup");
    expect(html.match(/id="[^"]+"/g)).toEqual(['id="setup"', 'id="setup-2"', 'id="setup-3"']);
    expect(renderMarkdown("## Setup")).toContain('id="setup"');
  });
});
