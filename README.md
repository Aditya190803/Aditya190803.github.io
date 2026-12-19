# Aditya Mer — Portfolio (Next.js)

A fast, modern portfolio built with Next.js 16, React 19, Tailwind CSS v4, and Framer Motion. It showcases projects, experience, education, and research with a crisp, “funky” theme.

- Live: https://adityamer.dev
- Repo: https://github.com/Aditya190803/Aditya190803.github.io

## Features
- Hero, Work, Case studies, Projects, Services, About, Research, Writing, FAQ and Contact sections
- Case studies at `/work`, with a live, scaled-down preview of each demo (data in `src/lib/caseStudies.ts`)
- Demo client projects served from `public/demos/` (concept work for fictional businesses, clearly labelled)
- Blog at `/blog` with an RSS feed at `/blog/rss.xml`
- Animated UI with Framer Motion and a bold, “brutalist” visual style
- Single-source data model in src/lib/data.ts
- Clickable research authors with LinkedIn links
- Static‑ready build (prerendered pages)

## Tech Stack
- Next.js 16 (App Router) + React 19
- Tailwind CSS v4 + PostCSS
- Framer Motion, Lucide React
- Bun (preferred) or Node/npm

## Writing a blog post
1. Add a Markdown file to `content/blog/`, for example `content/blog/my-post.md`. The file name becomes the URL.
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

## Demo client projects
Each demo has its own repository (`demo-*-client`) with tests and a README. The built files are
copied into `public/demos/<name>/` so they go live with this site. They are fictional businesses,
and every page says so.
