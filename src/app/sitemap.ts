import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { detailedProjects, profile } from "@/lib/data";
import { examples } from "@/lib/examples";

export const dynamic = "force-static";

/** `lastModified` is a real edit date: search engines ignore it once it changes on every build. */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const pages = [
    "",
    "/services",
    "/examples",
    ...examples.map((e) => `/examples/${e.slug}`),
    "/projects",
    ...detailedProjects.map((p) => `/projects/${p.slug}`),
    "/research",
    "/resume",
  ];
  return [
    ...pages.map((path) => ({ url: `${profile.url}${path}`, lastModified: profile.updated })),
    { url: `${profile.url}/blog`, lastModified: posts[0]?.date ?? profile.updated },
    ...posts.map((p) => ({ url: `${profile.url}/blog/${p.slug}`, lastModified: p.date })),
    { url: `${profile.url}/privacy`, lastModified: "2026-11-05" },
  ];
}
