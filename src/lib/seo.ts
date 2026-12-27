import type { Metadata } from "next";
import { profile, type Paper, type Project, type Service } from "./data";

const OG_DEFAULT = "/og.png";
const abs = (path: string) => `${profile.url}${path}`;
const personId = abs("/#person");

/**
 * Metadata for one page. Next.js replaces `openGraph` and `twitter` as whole objects, so a page that
 * only sets a title would otherwise share the home page's title and address.
 */
export function pageMeta({
  title,
  description,
  path,
  image = OG_DEFAULT,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  absoluteTitle?: boolean;
}): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: profile.name,
      locale: "en_IN",
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export const personLd = {
  "@type": "Person",
  "@id": personId,
  name: profile.name,
  url: profile.url,
  email: `mailto:${profile.email}`,
  jobTitle: profile.role,
  description: profile.intro,
  address: { "@type": "PostalAddress", addressLocality: "Mumbai", addressCountry: "IN" },
  worksFor: { "@type": "Organization", name: profile.current.company, url: profile.current.url },
  alumniOf: { "@type": "CollegeOrUniversity", name: "K. J. Somaiya Institute of Technology" },
  knowsAbout: [
    "Web development",
    "Next.js",
    "TypeScript",
    "Python",
    "Internal tools",
    "Artificial intelligence",
  ],
  sameAs: [profile.github, profile.linkedin],
};

export const websiteLd = {
  "@type": "WebSite",
  "@id": abs("/#website"),
  name: profile.name,
  url: profile.url,
  inLanguage: "en-IN",
  publisher: { "@id": personId },
};

export const profilePageLd = {
  "@type": "ProfilePage",
  url: profile.url,
  dateModified: profile.updated,
  mainEntity: personLd,
};

/** Trail from the home page; the last entry is the current page. */
export function breadcrumbLd(...trail: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "" }, ...trail].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: abs(c.path),
    })),
  };
}

export function projectLd(p: Project) {
  return {
    "@type": "SoftwareSourceCode",
    name: p.title,
    description: p.description,
    url: abs(`/projects/${p.slug}`),
    author: { "@id": personId },
    ...(p.github && { codeRepository: p.github }),
    ...(p.image && { image: abs(p.image) }),
    keywords: p.technologies.join(", "),
  };
}

export function serviceLd(s: Service) {
  return {
    "@type": "Service",
    name: s.title,
    description: s.body,
    url: abs(`/services#${s.slug}`),
    provider: { "@id": personId },
  };
}

export function paperLd(p: Paper) {
  return {
    "@type": "ScholarlyArticle",
    headline: p.title,
    abstract: p.abstract,
    datePublished: p.year,
    url: p.url,
    author: p.authors.map((a) => ({
      "@type": "Person",
      name: a.name,
      ...(a.url && { sameAs: a.url }),
    })),
  };
}
