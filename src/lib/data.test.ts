import { existsSync } from "node:fs";
// oxlint-disable-next-line vite-plus/prefer-vite-plus-imports -- vite-plus is not a dependency of this repo
import { expect, test } from "vitest";
import sitemap from "@/app/sitemap";
import { clientWork, detailedProjects, flier, homeProjects, projects, services } from "./data";

const inPublic = (path: string) => existsSync(`public${path}`);

test("project slugs are unique", () => {
  expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
});

test("every image the content points to exists", () => {
  const images = [
    ...projects.flatMap((p) => [p.image, p.detail?.shot?.src, p.detail && `/og/${p.slug}.jpg`]),
    ...clientWork.map((w) => w.image),
  ].filter((s): s is string => Boolean(s));
  expect(images.filter((i) => !inPublic(i))).toEqual([]);
});

test("home page projects have a page to link to, a picture and a short line", () => {
  expect(homeProjects.map((p) => p.slug).slice(0, 2)).toEqual(["facets", "openhex"]);
  for (const p of homeProjects) expect(p.detail && p.image && p.short && p.build, p.slug).toBeTruthy();
});

test("Flier leads with where it is used", () => {
  const p = detailedProjects.find((d) => d.slug === "flier");
  expect(p?.detail.usedBy?.name).toBe(flier.usedBy);
  expect(p?.detail.hire && p.image && p.build).toBeTruthy();
});

test("links between services and projects resolve", () => {
  const slugs = projects.map((p) => p.slug);
  const pages = detailedProjects.map((p) => p.slug);
  for (const { href } of services.flatMap((s) => s.examples)) {
    const page = href.match(/^\/projects\/(.+)$/)?.[1];
    const anchor = href.match(/^\/projects#(.+)$/)?.[1];
    if (page) expect(pages).toContain(page);
    if (anchor) expect(slugs).toContain(anchor);
  }
});

test("sitemap lists every project page once", () => {
  const urls = sitemap().map((e) => e.url);
  expect(new Set(urls).size).toBe(urls.length);
  for (const p of detailedProjects)
    expect(urls).toContain(`https://www.adityamer.dev/projects/${p.slug}`);
});
