# Aditya Mer — Portfolio (Next.js)

A fast, modern portfolio built with Next.js 16, React 19, Tailwind CSS v4, and Framer Motion. It showcases projects, experience, education, and research with a crisp, “funky” theme.

- Live: https://adityamer.dev
- Repo: https://github.com/Aditya190803/Aditya190803.github.io

## Features
- Hero, Work, Projects, About, Research, Writing, Services, Example builds, FAQ and Contact sections
- Examples at `/examples`: working demos of what I build, each with a write-up and a live, scaled-down preview (data in `src/lib/examples.ts`)
- The demos themselves are served from `public/demos/` and labelled as examples, not client work
- Blog at `/blog` with an RSS feed at `/blog/rss.xml`
- Animated UI with Framer Motion and a bold, “brutalist” visual style
- Portrait drawn in squares (`src/components/Squares.tsx`), and boxes down both sides that answer the scroll and the cursor and stay clear of text (`src/components/Backdrop.tsx`)
- Single-source data model in src/lib/data.ts
- Clickable research authors with LinkedIn links
- Static‑ready build (prerendered pages)

## Tech Stack
- Next.js 16 (App Router) + React 19
- Tailwind CSS v4 + PostCSS
- Framer Motion, Lucide React
- Bun (preferred) or Node/npm

## Writing a blog post
1. Add a Markdown file to `content/blog/`, for example `content/blog/my-post.md`. The file name becomes the URL, so use only lowercase letters and numbers, with single hyphens between words (not at the start or end); the build stops with a message if a name breaks this. The extension must be lowercase `.md`; files with any other extension are ignored.
2. Start it with front matter:
   ```
   ---
   title: My post
   date: 2026-12-20
   summary: One or two sentences for the list, RSS and search results.
   tags: Freelancing, Process
   draft: false
   ---
   ```
3. Write the post in Markdown below it. Posts with `draft: true` show only in `bun dev`.

The home page shows the three newest posts, and the sitemap and RSS feed pick new posts up on the next build.

## Example projects
The current versions are in `public/demos/<name>/` and go live with this site. Tests for their
rules are in `src/lib/kosh.test.ts`, `duesy.test.ts` and `kora.test.ts`. The first versions live in
separate repositories (`demo-kosh`, `demo-duesy-landing`, `demo-cafe-website`) that aren't
published yet. They are examples, not client work, and every page says so.
