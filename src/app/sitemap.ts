import type { MetadataRoute } from "next";
import { detailedProjects, profile } from "@/lib/data";

export const dynamic = "force-static";

/** `lastModified` is a real edit date: search engines ignore it once it changes on every build. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/services",
    "/projects",
    ...detailedProjects.map((p) => `/projects/${p.slug}`),
    "/research",
    "/resume",
  ];
  return [
    ...pages.map((path) => ({ url: `${profile.url}${path}`, lastModified: profile.updated })),
    { url: `${profile.url}/privacy`, lastModified: "2026-11-05" },
  ];
}
