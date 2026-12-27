// Blog posts are Markdown files in /content/blog, read at build time.
// Each file starts with a small front-matter block:
//
// ---
// title: Post title
// date: 2026-12-19
// summary: One or two sentences for the list and for search results.
// tags: Freelancing, Process
// draft: false
// ---

import fs from "node:fs";
import path from "node:path";
import { Marked } from "marked";

export interface Post {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  draft: boolean;
  minutes: number;
  html: string;
}

const DIR = path.join(process.cwd(), "content", "blog");

/** Parses `key: value` front matter. Enough for the fields above, with no extra dependency. */
export function parseFrontMatter(src: string): { data: Record<string, string>; body: string } {
  src = src.replace(/^\uFEFF/, ""); // some editors save a byte-order mark before the first ---
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(src);
  if (!m) return { data: {}, body: src };
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return { data, body: src.slice(m[0].length) };
}

export const readingMinutes = (text: string) => Math.max(1, Math.round(text.trim().split(/\s+/).length / 220));

/** Escapes text for use inside a double-quoted HTML attribute. */
// Marked hands over text that may already hold references like &amp;, so leave those alone.
const attr = (v: string) => v.replace(/&(?!#?\w+;)/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** True for a real calendar day written as YYYY-MM-DD. */
export function validDate(d: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = new Date(`${d}T00:00:00Z`);
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d;
}

/** A post's URL comes from its filename, so filenames must be plain lowercase words joined by hyphens. */
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const md = new Marked({ gfm: true });
// Heading ids already used in the post being rendered, so a second "Setup" becomes "setup-2".
let usedIds = new Map<string, number>();
// Links to other sites open in a new tab; headings get ids so they can be linked to.
md.use({
  renderer: {
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const ext = /^https?:\/\//.test(href);
      return `<a href="${attr(href)}"${title ? ` title="${attr(title)}"` : ""}${ext ? ' target="_blank" rel="noopener"' : ""}>${text}</a>`;
    },
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const base = text.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
      const n = (usedIds.get(base) ?? 0) + 1;
      usedIds.set(base, n);
      const id = n === 1 ? base : `${base}-${n}`;
      return `<h${depth} id="${id}">${text}</h${depth}>`;
    },
  },
});

/** Renders one post's Markdown, starting its heading ids afresh. */
export function renderMarkdown(body: string) {
  usedIds = new Map();
  return md.parse(body) as string;
}

function load(file: string): Post {
  const slug = file.replace(/\.md$/, "");
  if (!SLUG.test(slug)) throw new Error(`content/blog/${file}: rename it using only lowercase letters, numbers and hyphens (for example my-first-post.md). The filename becomes the post's web address.`);
  const { data, body } = parseFrontMatter(fs.readFileSync(path.join(DIR, file), "utf8"));
  if (!validDate(data.date ?? "")) throw new Error(`content/blog/${file}: set date to a real day written as YYYY-MM-DD, for example 2026-12-19.`);
  return {
    slug,
    title: data.title ?? file,
    date: data.date as string,
    summary: data.summary ?? "",
    tags: (data.tags ?? "").split(",").map((t) => t.trim()).filter(Boolean),
    draft: data.draft === "true",
    minutes: readingMinutes(body),
    html: renderMarkdown(body),
  };
}

/** Published posts, newest first. Drafts show only in `next dev`. */
export function getPosts(): Post[] {
  if (!fs.existsSync(DIR)) return [];
  const showDrafts = process.env.NODE_ENV === "development";
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map(load)
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const getPost = (slug: string) => getPosts().find((p) => p.slug === slug);

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
